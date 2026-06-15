<?php

namespace App\Controllers;

use App\Database;
use App\Response;
use PDO;
use Throwable;

class OrderController
{
    private const TOP_N = 3;

    public static function create(): void
    {
        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $items = $data['items'] ?? [];

        if (!is_array($items) || count($items) === 0) {
            Response::error('Корзина пуста', 422);
        }

        $cardNumber = preg_replace('/\D/', '', (string) ($data['card_number'] ?? ''));
        if (strlen($cardNumber) < 12) {
            Response::error('Некорректный номер карты', 422);
        }
        $cardLast4 = substr($cardNumber, -4);

        $db = Database::getConnection();

        $ids = array_values(array_unique(array_map(static fn ($item) => (int) ($item['dish_id'] ?? 0), $items)));
        $ids = array_filter($ids, static fn ($id) => $id > 0);
        if (count($ids) === 0) {
            Response::error('Корзина пуста', 422);
        }

        $placeholders = implode(',', array_fill(0, count($ids), '?'));
        $stmt = $db->prepare("SELECT * FROM dishes WHERE id IN ($placeholders)");
        $stmt->execute(array_values($ids));

        $dishes = [];
        foreach ($stmt->fetchAll() as $row) {
            $dishes[(int) $row['id']] = $row;
        }

        $total = 0.0;
        $orderItems = [];
        foreach ($items as $item) {
            $dishId = (int) ($item['dish_id'] ?? 0);
            $quantity = max(1, (int) ($item['quantity'] ?? 1));

            if (!isset($dishes[$dishId])) {
                continue;
            }
            $dish = $dishes[$dishId];

            if (!(bool) $dish['in_stock']) {
                Response::error("Блюдо «{$dish['name']}» закончилось и больше недоступно", 422);
            }

            $price = (float) $dish['price'];
            $total += $price * $quantity;
            $orderItems[] = [
                'dish_id' => $dishId,
                'name' => $dish['name'],
                'price' => $price,
                'quantity' => $quantity,
            ];
        }

        if (count($orderItems) === 0) {
            Response::error('Корзина пуста', 422);
        }

        $db->beginTransaction();
        try {
            $stmt = $db->prepare('INSERT INTO orders (total, card_last4, status) VALUES (:total, :card_last4, :status)');
            $stmt->execute([
                'total' => $total,
                'card_last4' => $cardLast4,
                'status' => 'paid',
            ]);
            $orderId = (int) $db->lastInsertId();
            $orderNumber = 'ЮУТУ-' . (100000 + $orderId);

            $db->prepare('UPDATE orders SET order_number = ? WHERE id = ?')->execute([$orderNumber, $orderId]);

            $itemStmt = $db->prepare('INSERT INTO order_items (order_id, dish_id, name, price, quantity) VALUES (?, ?, ?, ?, ?)');
            $salesStmt = $db->prepare('UPDATE dishes SET sales_count = sales_count + ? WHERE id = ?');

            foreach ($orderItems as $item) {
                $itemStmt->execute([$orderId, $item['dish_id'], $item['name'], $item['price'], $item['quantity']]);
                $salesStmt->execute([$item['quantity'], $item['dish_id']]);
            }

            self::recalculatePopularTags($db);

            $createdAtStmt = $db->prepare('SELECT created_at FROM orders WHERE id = ?');
            $createdAtStmt->execute([$orderId]);
            $createdAt = $createdAtStmt->fetchColumn();

            $db->commit();
        } catch (Throwable $e) {
            $db->rollBack();
            Response::error('Не удалось создать заказ', 500);
            return;
        }

        Response::json([
            'order_number' => $orderNumber,
            'created_at' => $createdAt,
            'total' => $total,
            'card_last4' => $cardLast4,
            'items' => array_map(static fn ($item) => [
                'name' => $item['name'],
                'price' => $item['price'],
                'quantity' => $item['quantity'],
            ], $orderItems),
        ], 201);
    }

    public static function show(string $orderNumber): void
    {
        $db = Database::getConnection();

        $stmt = $db->prepare('SELECT * FROM orders WHERE order_number = ?');
        $stmt->execute([$orderNumber]);
        $order = $stmt->fetch();

        if (!$order) {
            Response::error('Заказ не найден', 404);
        }

        $itemsStmt = $db->prepare('SELECT name, price, quantity FROM order_items WHERE order_id = ?');
        $itemsStmt->execute([(int) $order['id']]);

        Response::json([
            'order_number' => $order['order_number'],
            'created_at' => $order['created_at'],
            'total' => (float) $order['total'],
            'card_last4' => $order['card_last4'],
            'items' => array_map(static fn ($row) => [
                'name' => $row['name'],
                'price' => (float) $row['price'],
                'quantity' => (int) $row['quantity'],
            ], $itemsStmt->fetchAll()),
        ]);
    }

    /**
     * Блюда из топ-N по числу продаж автоматически получают тег "Популярное" (is_auto = 1).
     * Блюда, выпавшие из топа, теряют только автоматически выставленный тег —
     * вручную проставленные администратором теги не трогаются.
     */
    private static function recalculatePopularTags(PDO $db): void
    {
        $tagStmt = $db->prepare("SELECT id FROM tags WHERE slug = 'popular'");
        $tagStmt->execute();
        $popularId = (int) $tagStmt->fetchColumn();

        if ($popularId === 0) {
            return;
        }

        $topStmt = $db->prepare('SELECT id FROM dishes WHERE sales_count > 0 ORDER BY sales_count DESC, id ASC LIMIT ' . self::TOP_N);
        $topStmt->execute();
        $topIds = array_map('intval', $topStmt->fetchAll(PDO::FETCH_COLUMN));

        $insertStmt = $db->prepare('INSERT IGNORE INTO dish_tags (dish_id, tag_id, is_auto) VALUES (?, ?, 1)');
        foreach ($topIds as $dishId) {
            $insertStmt->execute([$dishId, $popularId]);
        }

        if (count($topIds) > 0) {
            $placeholders = implode(',', array_fill(0, count($topIds), '?'));
            $params = array_merge([$popularId], $topIds);
            $db->prepare("DELETE FROM dish_tags WHERE tag_id = ? AND is_auto = 1 AND dish_id NOT IN ($placeholders)")
                ->execute($params);
        } else {
            $db->prepare('DELETE FROM dish_tags WHERE tag_id = ? AND is_auto = 1')->execute([$popularId]);
        }
    }
}
