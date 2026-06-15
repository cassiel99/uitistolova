<?php

namespace App;

class Auth
{
    public static function start(): void
    {
        if (session_status() === PHP_SESSION_NONE) {
            session_set_cookie_params([
                'lifetime' => 0,
                'path' => '/',
                'samesite' => 'Lax',
            ]);
            session_start();
        }
    }

    public static function login(int $id, string $username): void
    {
        self::start();
        $_SESSION['admin_id'] = $id;
        $_SESSION['admin_username'] = $username;
    }

    public static function logout(): void
    {
        self::start();
        $_SESSION = [];
        session_destroy();
    }

    public static function user(): ?array
    {
        self::start();
        if (!isset($_SESSION['admin_id'])) {
            return null;
        }
        return [
            'id' => $_SESSION['admin_id'],
            'username' => $_SESSION['admin_username'],
        ];
    }

    public static function requireAuth(): array
    {
        $user = self::user();
        if (!$user) {
            Response::error('Не авторизован', 401);
        }
        return $user;
    }
}
