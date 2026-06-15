SET NAMES utf8mb4;

CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  sort_order INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tags (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  slug VARCHAR(50) NOT NULL UNIQUE,
  color VARCHAR(20) NOT NULL DEFAULT '#2bbf9e'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE dishes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  image VARCHAR(500) NOT NULL,
  category_id INT NOT NULL,
  in_stock TINYINT(1) NOT NULL DEFAULT 1,
  sales_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE dish_tags (
  dish_id INT NOT NULL,
  tag_id INT NOT NULL,
  is_auto TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (dish_id, tag_id),
  FOREIGN KEY (dish_id) REFERENCES dishes(id) ON DELETE CASCADE,
  FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(20) NULL,
  total DECIMAL(10,2) NOT NULL,
  card_last4 VARCHAR(4) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'paid',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_order_number (order_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  dish_id INT NOT NULL,
  name VARCHAR(150) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  quantity INT NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Категории
INSERT INTO categories (id, name, slug, sort_order) VALUES
  (1, 'Супы', 'soups', 1),
  (2, 'Горячее', 'hot', 2),
  (3, 'Салаты', 'salads', 3),
  (4, 'Гарниры', 'sides', 4),
  (5, 'Напитки', 'drinks', 5),
  (6, 'Десерты и выпечка', 'desserts', 6);

-- Теги
INSERT INTO tags (id, name, slug, color) VALUES
  (1, 'Новинка', 'new', '#2bbf9e'),
  (2, 'Популярное', 'popular', '#ff9f43'),
  (3, 'Острое', 'spicy', '#e74c3c'),
  (4, 'Вегетарианское', 'vegetarian', '#27ae60'),
  (5, 'Хит', 'hit', '#f1c40f');

-- Блюда
INSERT INTO dishes (id, name, description, price, image, category_id, in_stock, sales_count) VALUES
  (1, 'Борщ со сметаной', 'Наваристый борщ на говяжьем бульоне со свёклой, капустой и сметаной', 120.00, '', 1, 1, 18),
  (2, 'Солянка мясная', 'Сборная мясная солянка с копчёностями, оливками и лимоном', 135.00, '', 1, 1, 0),
  (3, 'Куриный суп с лапшой', 'Лёгкий бульон с курицей, домашней лапшой и овощами', 110.00, '', 1, 1, 5),
  (4, 'Грибной крем-суп', 'Крем-суп из шампиньонов со сливками и гренками', 130.00, '', 1, 0, 0),

  (5, 'Котлета по-киевски', 'Куриная котлета с маслом и зеленью в хрустящей панировке', 180.00, '', 2, 1, 8),
  (6, 'Плов с курицей', 'Рассыпчатый рис с курицей, морковью и специями', 170.00, '', 2, 1, 2),
  (7, 'Гуляш с подливой', 'Тушёная говядина в густом томатном соусе со специями', 190.00, '', 2, 1, 0),
  (8, 'Рыба с овощами на пару', 'Филе минтая с овощным ассорти, приготовленные на пару', 175.00, '', 2, 1, 0),
  (9, 'Паста карбонара', 'Спагетти с беконом, сыром и сливочным соусом', 165.00, '', 2, 1, 0),

  (10, 'Салат Оливье', 'Картофель, морковь, яйцо, горошек и колбаса под майонезом', 90.00, '', 3, 1, 2),
  (11, 'Греческий салат', 'Огурцы, томаты, перец, маслины и сыр фета с оливковым маслом', 95.00, '', 3, 1, 0),
  (12, 'Винегрет', 'Свёкла, картофель, морковь, квашеная капуста и зелёный горошек', 80.00, '', 3, 1, 0),

  (13, 'Картофельное пюре', 'Нежное пюре на сливочном масле', 60.00, '', 4, 1, 0),
  (14, 'Рис отварной', 'Рассыпчатый рис на гарнир', 55.00, '', 4, 1, 0),
  (15, 'Гречка с маслом', 'Гречневая каша со сливочным маслом', 55.00, '', 4, 0, 0),

  (16, 'Чай чёрный', 'Классический чёрный чай', 30.00, '', 5, 1, 9),
  (17, 'Компот из сухофруктов', 'Домашний компот из яблок, груш и кураги', 40.00, '', 5, 1, 4),
  (18, 'Морс клюквенный', 'Освежающий клюквенный морс собственного приготовления', 45.00, '', 5, 1, 6),
  (19, 'Кофе американо', 'Чёрный кофе американо', 70.00, '', 5, 1, 0),

  (20, 'Сырники со сметаной', 'Творожные сырники со сметаной и ягодным джемом', 85.00, '', 6, 1, 0),
  (21, 'Блинчики с творогом', 'Тонкие блинчики с нежной творожной начинкой', 80.00, '', 6, 1, 0),
  (22, 'Чизкейк Нью-Йорк', 'Классический чизкейк на песочной основе с ягодным соусом', 110.00, '', 6, 1, 0);

-- Теги блюд (ручные теги администратора)
INSERT INTO dish_tags (dish_id, tag_id, is_auto) VALUES
  (7, 3, 0),   -- Гуляш с подливой -> Острое
  (9, 1, 0),   -- Паста карбонара -> Новинка
  (11, 4, 0),  -- Греческий салат -> Вегетарианское
  (12, 4, 0),  -- Винегрет -> Вегетарианское
  (18, 1, 0),  -- Морс клюквенный -> Новинка
  (22, 1, 0),  -- Чизкейк Нью-Йорк -> Новинка
  (6, 5, 0);   -- Плов с курицей -> Хит

-- Автоматический тег "Популярное" (топ-3 по продажам: Борщ, Чай, Котлета по-киевски)
INSERT INTO dish_tags (dish_id, tag_id, is_auto) VALUES
  (1, 2, 1),
  (16, 2, 1),
  (5, 2, 1);

-- Демонстрационные заказы (формируют sales_count выше)
INSERT INTO orders (id, order_number, total, card_last4, status, created_at) VALUES
  (1, 'ЮУТУ-100001', 1140.00, '4242', 'paid', '2026-06-12 12:30:00'),
  (2, 'ЮУТУ-100002', 1420.00, '1111', 'paid', '2026-06-13 13:15:00'),
  (3, 'ЮУТУ-100003', 2810.00, '9087', 'paid', '2026-06-14 12:45:00');

INSERT INTO order_items (order_id, dish_id, name, price, quantity) VALUES
  (1, 1, 'Борщ со сметаной', 120.00, 4),
  (1, 16, 'Чай чёрный', 30.00, 4),
  (1, 5, 'Котлета по-киевски', 180.00, 3),

  (2, 1, 'Борщ со сметаной', 120.00, 5),
  (2, 18, 'Морс клюквенный', 45.00, 6),
  (2, 3, 'Куриный суп с лапшой', 110.00, 5),

  (3, 1, 'Борщ со сметаной', 120.00, 9),
  (3, 5, 'Котлета по-киевски', 180.00, 5),
  (3, 16, 'Чай чёрный', 30.00, 5),
  (3, 17, 'Компот из сухофруктов', 40.00, 4),
  (3, 10, 'Салат Оливье', 90.00, 2),
  (3, 6, 'Плов с курицей', 170.00, 2);

-- Администратор: admin / admin123 (пароль хранится как SHA-256, см. AdminAuthController)
INSERT INTO admins (username, password_hash) VALUES
  ('admin', '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9');

-- AUTO_INCREMENT после явных id
ALTER TABLE categories AUTO_INCREMENT = 7;
ALTER TABLE tags AUTO_INCREMENT = 6;
ALTER TABLE dishes AUTO_INCREMENT = 23;
ALTER TABLE orders AUTO_INCREMENT = 4;
