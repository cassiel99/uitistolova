<?php

namespace App\Controllers;

use App\Auth;
use App\Database;
use App\Response;
use PDO;

class DishController
{
    private const POPULAR_SLUG = 'popular';

    public static function index(): void
    {
        $db = Database::getConnection();

        $sql = 'SELECT d.*, c.name AS category_name, c.slug AS category_slug
                FROM dishes d
                JOIN categories c ON c.id = d.category_id';
        $conditions = [];
        $params = [];

        if (!empty($_GET['category'])) {
            $conditions[] = 'c.slug = :category';
            $params['category'] = $_GET['category'];
        }

        if (!empty($_GET['tag'])) {
            $conditions[] = 'd.id IN (SELECT dt.dish_id FROM dish_tags dt JOIN tags t ON t.id = dt.tag_id WHERE t.slug = :tag)';
            $params['tag'] = $_GET['tag'];
        }

        if (isset($_GET['in_stock'])) {
            $conditions[] = 'd.in_stock = :in_stock';
            $params['in_stock'] = $_GET['in_stock'] === '1' ? 1 : 0;
        }

        if ($conditions) {
            $sql .= ' WHERE ' . implode(' AND ', $conditions);
        }
        $sql .= ' ORDER BY d.id';

        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        $dishes = $stmt->fetchAll();

        $tagsByDish = self::loadTagsByDish($db);

        Response::json(array_map(static fn ($dish) => self::format($dish, $tagsByDish), $dishes));
    }

    public static function create(): void
    {
        Auth::requireAuth();
        $data = self::input();
        self::validate($data);

        $db = Database::getConnection();
        $stmt = $db->prepare('INSERT INTO dishes (name, description, price, image, category_id, in_stock)
                               VALUES (:name, :description, :price, :image, :category_id, :in_stock)');
        $stmt->execute([
            'name' => $data['name'],
            'description' => $data['description'] ?? '',
            'price' => $data['price'],
            'image' => $data['image'],
            'category_id' => (int) $data['category_id'],
            'in_stock' => empty($data['in_stock']) ? 0 : 1,
        ]);

        $id = (int) $db->lastInsertId();

        if (isset($data['tags']) && is_array($data['tags'])) {
            self::syncTags($db, $id, $data['tags']);
        }

        Response::json(['id' => $id], 201);
    }

    public static function update(string $id): void
    {
        Auth::requireAuth();
        $data = self::input();
        self::validate($data);

        $db = Database::getConnection();
        $stmt = $db->prepare('UPDATE dishes SET name = :name, description = :description, price = :price,
                               image = :image, category_id = :category_id, in_stock = :in_stock WHERE id = :id');
        $stmt->execute([
            'name' => $data['name'],
            'description' => $data['description'] ?? '',
            'price' => $data['price'],
            'image' => $data['image'],
            'category_id' => (int) $data['category_id'],
            'in_stock' => empty($data['in_stock']) ? 0 : 1,
            'id' => (int) $id,
        ]);

        if (isset($data['tags']) && is_array($data['tags'])) {
            self::syncTags($db, (int) $id, $data['tags']);
        }

        Response::json(['ok' => true]);
    }

    public static function delete(string $id): void
    {
        Auth::requireAuth();
        $db = Database::getConnection();
        $db->prepare('DELETE FROM dishes WHERE id = ?')->execute([(int) $id]);
        Response::json(['ok' => true]);
    }

    public static function setStock(string $id): void
    {
        Auth::requireAuth();
        $data = self::input();
        $db = Database::getConnection();
        $db->prepare('UPDATE dishes SET in_stock = ? WHERE id = ?')
            ->execute([empty($data['in_stock']) ? 0 : 1, (int) $id]);
        Response::json(['ok' => true]);
    }

    public static function setTags(string $id): void
    {
        Auth::requireAuth();
        $data = self::input();
        $db = Database::getConnection();
        self::syncTags($db, (int) $id, $data['tags'] ?? []);
        Response::json(['ok' => true]);
    }

    private static function input(): array
    {
        return json_decode(file_get_contents('php://input'), true) ?? [];
    }

    private static function validate(array $data): void
    {
        if (
            empty($data['name'])
            || !isset($data['price'])
            || !is_numeric($data['price'])
            || empty($data['category_id'])
            || empty($data['image'])
        ) {
            Response::error('Заполните все обязательные поля', 422);
        }
    }

    /**
     * Синхронизирует ручные теги блюда (всё, кроме "Популярное", которым управляет алгоритм).
     */
    private static function syncTags(PDO $db, int $dishId, array $tagIds): void
    {
        $popularStmt = $db->prepare('SELECT id FROM tags WHERE slug = ?');
        $popularStmt->execute([self::POPULAR_SLUG]);
        $popularId = (int) $popularStmt->fetchColumn();

        $tagIds = array_values(array_unique(array_filter(
            array_map('intval', $tagIds),
            static fn ($tagId) => $tagId !== $popularId
        )));

        $db->prepare('DELETE FROM dish_tags WHERE dish_id = ? AND tag_id != ?')->execute([$dishId, $popularId]);

        $insertStmt = $db->prepare('INSERT INTO dish_tags (dish_id, tag_id, is_auto) VALUES (?, ?, 0)');
        foreach ($tagIds as $tagId) {
            $insertStmt->execute([$dishId, $tagId]);
        }
    }

    private static function loadTagsByDish(PDO $db): array
    {
        $rows = $db->query('SELECT dt.dish_id, t.id, t.name, t.slug, t.color, dt.is_auto
                             FROM dish_tags dt JOIN tags t ON t.id = dt.tag_id')->fetchAll();

        $byDish = [];
        foreach ($rows as $row) {
            $byDish[(int) $row['dish_id']][] = [
                'id' => (int) $row['id'],
                'name' => $row['name'],
                'slug' => $row['slug'],
                'color' => $row['color'],
                'is_auto' => (bool) $row['is_auto'],
            ];
        }

        return $byDish;
    }

    private static function format(array $dish, array $tagsByDish): array
    {
        $id = (int) $dish['id'];

        return [
            'id' => $id,
            'name' => $dish['name'],
            'description' => $dish['description'],
            'price' => (float) $dish['price'],
            'image' => $dish['image'],
            'category' => [
                'id' => (int) $dish['category_id'],
                'name' => $dish['category_name'],
                'slug' => $dish['category_slug'],
            ],
            'in_stock' => (bool) $dish['in_stock'],
            'sales_count' => (int) $dish['sales_count'],
            'tags' => $tagsByDish[$id] ?? [],
        ];
    }
}
