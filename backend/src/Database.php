<?php

namespace App;

use PDO;
use PDOException;

class Database
{
    private static ?PDO $instance = null;

    public static function getConnection(): PDO
    {
        if (self::$instance !== null) {
            return self::$instance;
        }

        $host = getenv('DB_HOST') ?: 'db';
        $name = getenv('DB_NAME') ?: 'cafeteria';
        $user = getenv('DB_USER') ?: 'cafeteria';
        $pass = getenv('DB_PASSWORD') ?: 'cafeteria';
        $dsn = "mysql:host={$host};dbname={$name};charset=utf8mb4";

        $attempts = 0;
        while (true) {
            try {
                self::$instance = new PDO($dsn, $user, $pass, [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                ]);
                return self::$instance;
            } catch (PDOException $e) {
                $attempts++;
                if ($attempts >= 15) {
                    throw $e;
                }
                sleep(1);
            }
        }
    }
}
