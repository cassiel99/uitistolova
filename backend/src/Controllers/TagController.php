<?php

namespace App\Controllers;

use App\Auth;
use App\Database;
use App\Response;

class TagController
{
    public static function index(): void
    {
        $db = Database::getConnection();
        $rows = $db->query('SELECT id, name, slug, color FROM tags ORDER BY id')->fetchAll();

        Response::json(array_map(static fn ($row) => [
            'id' => (int) $row['id'],
            'name' => $row['name'],
            'slug' => $row['slug'],
            'color' => $row['color'],
        ], $rows));
    }

    public static function create(): void
    {
        Auth::requireAuth();
        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        $name = trim((string) ($data['name'] ?? ''));
        if ($name === '') {
            Response::error('Укажите название тега', 422);
        }

        $color = (string) ($data['color'] ?? '#2bbf9e');
        if (!preg_match('/^#[0-9a-fA-F]{6}$/', $color)) {
            $color = '#2bbf9e';
        }

        $db = Database::getConnection();

        $slug = self::uniqueSlug($db, self::slugify($name));

        $stmt = $db->prepare('INSERT INTO tags (name, slug, color) VALUES (:name, :slug, :color)');
        $stmt->execute(['name' => $name, 'slug' => $slug, 'color' => $color]);

        Response::json([
            'id' => (int) $db->lastInsertId(),
            'name' => $name,
            'slug' => $slug,
            'color' => $color,
        ], 201);
    }

    private static function uniqueSlug(\PDO $db, string $base): string
    {
        $slug = $base;
        $stmt = $db->prepare('SELECT COUNT(*) FROM tags WHERE slug = ?');
        $i = 2;
        while (true) {
            $stmt->execute([$slug]);
            if ((int) $stmt->fetchColumn() === 0) {
                return $slug;
            }
            $slug = $base . '-' . $i;
            $i++;
        }
    }

    private static function slugify(string $value): string
    {
        $map = [
            'а' => 'a', 'б' => 'b', 'в' => 'v', 'г' => 'g', 'д' => 'd', 'е' => 'e', 'ё' => 'e',
            'ж' => 'zh', 'з' => 'z', 'и' => 'i', 'й' => 'i', 'к' => 'k', 'л' => 'l', 'м' => 'm',
            'н' => 'n', 'о' => 'o', 'п' => 'p', 'р' => 'r', 'с' => 's', 'т' => 't', 'у' => 'u',
            'ф' => 'f', 'х' => 'h', 'ц' => 'c', 'ч' => 'ch', 'ш' => 'sh', 'щ' => 'sch', 'ъ' => '',
            'ы' => 'y', 'ь' => '', 'э' => 'e', 'ю' => 'yu', 'я' => 'ya',
        ];

        $value = mb_strtolower($value);
        $value = strtr($value, $map);
        $value = preg_replace('/[^a-z0-9]+/u', '-', $value);
        $value = trim($value, '-');

        return $value !== '' ? $value : 'tag';
    }
}
