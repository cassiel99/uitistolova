<?php

use App\Controllers\AdminAuthController;
use App\Controllers\CategoryController;
use App\Controllers\DishController;
use App\Controllers\OrderController;
use App\Controllers\TagController;
use App\Controllers\UploadController;
use App\Router;

/** @var Router $router */

$router->get('/api/categories', [CategoryController::class, 'index']);
$router->get('/api/tags', [TagController::class, 'index']);
$router->get('/api/dishes', [DishController::class, 'index']);

$router->post('/api/orders', [OrderController::class, 'create']);
$router->get('/api/orders/{number}', [OrderController::class, 'show']);

$router->post('/api/admin/login', [AdminAuthController::class, 'login']);
$router->post('/api/admin/logout', [AdminAuthController::class, 'logout']);
$router->get('/api/admin/me', [AdminAuthController::class, 'me']);

$router->post('/api/admin/dishes', [DishController::class, 'create']);
$router->put('/api/admin/dishes/{id}', [DishController::class, 'update']);
$router->delete('/api/admin/dishes/{id}', [DishController::class, 'delete']);
$router->put('/api/admin/dishes/{id}/stock', [DishController::class, 'setStock']);
$router->put('/api/admin/dishes/{id}/tags', [DishController::class, 'setTags']);

$router->post('/api/admin/tags', [TagController::class, 'create']);

$router->post('/api/admin/upload', [UploadController::class, 'store']);
