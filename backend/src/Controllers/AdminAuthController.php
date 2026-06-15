<?php

namespace App\Controllers;

use App\Auth;
use App\Database;
use App\Response;

class AdminAuthController
{
    public static function login(): void
    {
        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $username = trim((string) ($data['username'] ?? ''));
        $password = (string) ($data['password'] ?? '');

        if ($username === '' || $password === '') {
            Response::error('Введите логин и пароль', 422);
        }

        $db = Database::getConnection();
        $stmt = $db->prepare('SELECT * FROM admins WHERE username = ?');
        $stmt->execute([$username]);
        $admin = $stmt->fetch();

        if (!$admin || !hash_equals($admin['password_hash'], hash('sha256', $password))) {
            Response::error('Неверный логин или пароль', 401);
        }

        Auth::login((int) $admin['id'], $admin['username']);

        Response::json(['id' => (int) $admin['id'], 'username' => $admin['username']]);
    }

    public static function logout(): void
    {
        Auth::logout();
        Response::json(['ok' => true]);
    }

    public static function me(): void
    {
        $user = Auth::user();
        if (!$user) {
            Response::error('Не авторизован', 401);
        }
        Response::json($user);
    }
}
