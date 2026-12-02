import "./scss/styles.scss";

import { Products } from "./components/models/Products";
import { Cart } from "./components/models/Cart";
import { Buyer } from "./components/models/Buyer";

import { apiProducts } from "./utils/data";
import { ApiProductService } from "./components/ApiProductService";
import { Api } from "./components/base/Api";
import { API_URL } from "./utils/constants";
import { IProductsApiResponse } from "./types";

const products = new Products();
console.log("Тестируем модель каталога товаров");

//Наполняем католог моковыми данными
products.setProducts(apiProducts.items);

// Проверяем наличие данных в каталого
console.log("Все товары:", products.getProducts());

// Проверяем, что можно получить товар по ID
console.log("Товар по id:", products.getProduct(apiProducts.items[0].id));

// Устанавливаем товар для подробного изучения
products.setSelectedProduct(apiProducts.items[1].id);

// Проверяем товар, выбранный для подробного изучения
console.log("Подробное описание товара:", products.getSelectedProduct());

const cart = new Cart();
console.log("Тестируем модель корзины товаров");

// Добавим товары в корзину
cart.addProduct(apiProducts.items[2]);
cart.addProduct(apiProducts.items[3]);
cart.addProduct(apiProducts.items[0]);

// Проверяем наличие товаров в корзине
console.log("Корзина товаров:", cart.getProducts());

// Удалим товар из корзины
cart.deleteProduct(apiProducts.items[3]);

// Проверим наличие товара в корзине
console.log(
    `Есть ли ${apiProducts.items[3].title} в корзине`,
    cart.isInCart(apiProducts.items[3].id),
);
console.log(
    `Есть ли ${apiProducts.items[0].title} в корзине`,
    cart.isInCart(apiProducts.items[0].id),
);

// Узнаем количество товаров в корзине
console.log("Количество товаров в корзине:", cart.getProductsCount());

// Узнаем общую стоимость товаров в корзине
console.log("Общая стоимость товаров в корзине:", cart.getTotal());

// Очистим корзину
cart.clear();
console.log("Очистили корзину");

// Проверим товары в корзине
console.log("Пустая корзина:", cart.getProductsCount());

const buyer = new Buyer();
console.log("Тестируем модель покупателя");

buyer.setBuyer({
    payment: "CARD",
    email: "test@ya.ru",
    phone: "+79876543210",
    address: "Russia",
});

// Проверяем данные покупателя
console.log("Покупатель:", buyer.getBuyer());

// Очищаем данные покупателя
buyer.clear();

//Проверяем работу валидации покупателя
console.log("Валидация покупателя:", buyer.validateBuyer());

buyer.setBuyer({
    payment: "CARD",
    email: "",
    phone: "+79876543210",
    address: "",
});

console.log("Валидация покупателя:", buyer.validateBuyer());

// создадим новый экземпляр каталога, для хранения данных полученных с сервера
const productsFromApi = new Products();

//  тестируем работу сервера
console.log("Тестируем работу сервера");
const apiProductService = new ApiProductService(new Api(API_URL));
apiProductService.getProducts().then((res: IProductsApiResponse) => {
    console.log("Данные полученные с сервера", res.items);
    productsFromApi.setProducts(res.items);

    // Выведем каталог товаров сохраненный в модели каталога
    console.log(
        "Каталог товаров, полученны со сервера и сохраненный в модели:",
        productsFromApi.getProducts(),
    );
});
