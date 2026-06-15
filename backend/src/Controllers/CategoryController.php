<?php

namespace App\Controllers;

use App\Database;
use App\Response;

class CategoryController
{
    public static function index(): void
    {
        $db = Database::getConnection();
        $rows = $db->query('SELECT id, name, slug FROM categories ORDER BY sort_order, id')->fetchAll();

        Response::json(array_map(static fn ($row) => [
            'id' => (int) $row['id'],
            'name' => $row['name'],
            'slug' => $row['slug'],
        ], $rows));
    }
}
