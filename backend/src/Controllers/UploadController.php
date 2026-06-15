<?php

namespace App\Controllers;

use App\Auth;
use App\Response;

class UploadController
{
    private const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
    private const MAX_SIZE = 5 * 1024 * 1024;

    public static function store(): void
    {
        Auth::requireAuth();

        if (empty($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
            Response::error('Файл не загружен', 422);
        }

        $file = $_FILES['image'];

        if ($file['size'] > self::MAX_SIZE) {
            Response::error('Файл слишком большой (максимум 5 МБ)', 422);
        }

        $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        if (!in_array($extension, self::ALLOWED_EXTENSIONS, true)) {
            Response::error('Поддерживаются только изображения JPG, PNG, GIF, WEBP', 422);
        }

        if (getimagesize($file['tmp_name']) === false) {
            Response::error('Файл повреждён или не является изображением', 422);
        }

        $uploadDir = __DIR__ . '/../../public/uploads';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0775, true);
        }

        $filename = bin2hex(random_bytes(16)) . '.' . $extension;
        move_uploaded_file($file['tmp_name'], $uploadDir . '/' . $filename);

        Response::json(['url' => '/uploads/' . $filename], 201);
    }
}
