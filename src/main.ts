import "./scss/styles.scss";

// подключение API
import { apiProducts } from "./utils/data";
import { ApiProductService } from "./components/ApiProductService";
import { Api } from "./components/base/Api";
import { API_URL } from "./utils/constants";
import { CDN_URL } from "./utils/constants";
import { IProductsApiResponse, TPayment } from "./types";

// подключение брокера событий
import { EventEmitter } from "./components/base/Events";

// подключение моделей
import { Products } from "./components/models/Products";
import { IProduct } from "./types";
import { Cart } from "./components/models/Cart";
import { Buyer } from "./components/models/Buyer";

// подключение слоя представления
import { Header } from "./components/views/Header";
import { GalleryProductCard } from "./components/views/GalleryProductCard";
import { Gallery } from "./components/views/Gallery";
import { Modal } from "./components/views/Modal";
import { FullProductCard } from "./components/views/FullProductCard";
import { CartProductCard } from "./components/views/CartProductCard";
import { CartView } from "./components/views/CartView";
import { PaymentAddressForm } from "./components/views/PaymentAddressForm";
import { ContactsForm } from "./components/views/ContactsForm";
import { SuccessOrder } from "./components/views/SuccessOrder";

// подключение утилит
import { ensureElement, cloneTemplate } from "./utils/utils";

/* -------Участники-------------- */

// создадим брокер событий один на всё приложение
const events = new EventEmitter();
// подпишемся на все события и выведем их в консоль для отладки приложения
events.onAll(({ eventName, data }) => console.log(eventName, data));

// создадим экземпляр модели каталога
const products = new Products(events);

// создадим экземпляр модели корзины
const cart = new Cart(events);

// создадим экземпляр модели корзины
const buyer = new Buyer(events);

// Шапка сайта живёт в статичной разметке страницы.
const header = new Header(ensureElement<HTMLElement>(".header"), events);

// Каталог живёт в статичной разметке страницы.
const gallery = new Gallery(ensureElement<HTMLElement>(".gallery"));

// модальное окно находится в статичной разметке
const modal = new Modal(ensureElement<HTMLElement>("#modal-container"));

// Подробную карточку создаём один раз — статичный компонент.
const fullProductCard = new FullProductCard(
    cloneTemplate<HTMLElement>("#card-preview"),
    events,
);

// Корзину создаём один раз из шаблона — статичный компонент.
const cartView = new CartView(cloneTemplate<HTMLElement>("#basket"), events);

// Формы создаём один раз из шаблона — статичный компонент.
const paymentAddressForm = new PaymentAddressForm(
    cloneTemplate<HTMLFormElement>("#order"),
    events,
);
const contactsForm = new ContactsForm(
    cloneTemplate<HTMLFormElement>("#contacts"),
    events,
);

// Сообщение об успешном заказе создаём один раз из шаблона — статичный компонент.
const successOrder = new SuccessOrder(
    cloneTemplate<HTMLElement>("#success"),
    events,
);

// создадим экземпляр класса Api
const api = new Api(API_URL);
// запросим с сервера данные о товарах
const apiProductService = new ApiProductService(api);
apiProductService
    .getProducts()
    .then((res: IProductsApiResponse) => {
        // console.log("Данные полученные с сервера", res.items);
        // поместим данные о товарах в модель Products
        products.setProducts(
            res.items.map((item) => {
                // сразу перезапишем краткие ссылки на источник изображения на полные
                return Object.assign(item, { image: CDN_URL + item.image });
            }),
        );

        // // Выведем каталог товаров сохраненный в модели каталога
        // console.log(
        //     "Каталог товаров, полученны со сервера и сохраненный в модели:",
        //     products.getProducts(),
        // );
    })
    .catch((error) => {
        console.log("Не удалось загрузить каталог товаров.", error);
    });

/* --------Презентер---------------- */

// Products изменился → забрать товары у модели и перерисовать карточки.
events.on("products:changed", () => {
    const cards = products.getProducts().map((item) => {
        return new GalleryProductCard(
            cloneTemplate<HTMLElement>("#card-catalog"),
            {
                // Клик по телу карточки: сообщаем факт — какой товар выбрали.
                onClick: () => events.emit("card:selected", item),
            },
        ).render({
            category: item.category,
            image: item.image,
            title: item.title,
            price: item.price,
        });
    });

    // Отдаём готовые элементы каталогу.
    gallery.render({ catalog: cards });
});

// Выбрали товар - запомнить в модели выбранный товар.
events.on("card:selected", (item: IProduct) => {
    products.setSelectedProduct(item.id);
});

// Изменился товар для подробного просмотра - открыть модальное окно для просмотра товара.
events.on("products:selected", () => {
    const selectedProduct = products.getSelectedProduct();
    if (selectedProduct) {
        modal.render({
            content: fullProductCard.render({
                title: selectedProduct.title,
                price: selectedProduct.price,
                category: selectedProduct.category,
                text: selectedProduct.description,
                image: selectedProduct.image,
                isInCart: cart.isInCart(selectedProduct.id),
            }),
        });
    }
});

// клик по кнопке "Купит"/"Удалить из корзины" на карточке с подробной информацией о товаре.
// Добавить/удалить товар из корзины, который был выбран для просмотра подробного описания.
// и перерисовать карточку с подробным описаием товара
events.on("card:submitted", () => {
    const selectedProduct = products.getSelectedProduct();
    if (selectedProduct) {
        if (!cart.isInCart(selectedProduct.id)) {
            cart.addProduct(selectedProduct);
            console.log(
                "Товары в корзине после добавления:",
                cart.getProducts(),
            );
        } else {
            cart.deleteProduct(selectedProduct.id);
            console.log("Товары в корзине после удаления:", cart.getProducts());
        }
        fullProductCard.render({
            title: selectedProduct.title,
            price: selectedProduct.price,
            category: selectedProduct.category,
            text: selectedProduct.description,
            image: selectedProduct.image,
            isInCart: cart.isInCart(selectedProduct.id),
        });
    }
});

// клик по значку корзины. Открытие корзины.
events.on("cart:opened", () => {
    // товары в корзине
    const cartProducts = cart.getProducts();
    // коллекция DOM-элементов из товаров в корзине
    const cartProductElements = cartProducts.map((item, index) => {
        return new CartProductCard(cloneTemplate<HTMLElement>("#card-basket"), {
            // клик по кнопке удалить товар из корзины
            onDelete: () => events.emit("cart:deleted", item),
        }).render({
            index: index + 1,
            title: item.title,
            price: item.price,
        });
    });
    modal.render({
        content: cartView.render({
            list: cartProductElements,
            total: cart.getTotal(),
        }),
    });
});

// событие на клик по кнопке удалить товар из корзины - удаляем товар из корзины
events.on("cart:deleted", (item: IProduct) => {
    cart.deleteProduct(item.id);
});

// клик по кнопке "оформить" в корзине. Инициация оформления заказа,
// вызов формы с выбором вида оплаты и адресом.
events.on("cart:bought", () => {
    modal.render({
        content: paymentAddressForm.render(),
    });
});

// данные модели Cart изменились.
events.on("cart:changed", () => {
    // изменить счетчик в шапке
    header.render({ counter: cart.getProductsCount() });

    // товары в корзине
    const cartProducts = cart.getProducts();
    // коллекция DOM-элементов из товаров в корзине
    const cartProductElements = cartProducts.map((item, index) => {
        return new CartProductCard(cloneTemplate<HTMLElement>("#card-basket"), {
            // клик по кнопке удалить товар из корзины
            onDelete: () => events.emit("cart:deleted", item),
        }).render({
            index: index + 1,
            title: item.title,
            price: item.price,
        });
    });

    // изменить отображение корзины в модальном окне
    cartView.render({
        list: cartProductElements,
        total: cart.getTotal(),
    });
});

// клик по кнопке далее на форме с выбором вида оплаты и адресом.
// Переход к форме с контактами.
events.on("payment:submitted", () => {
    modal.render({
        content: contactsForm.render(),
    });
});

// клик по кнопке оплатить на форме "контакты".
// Вывод модального окна с информацией об успешном заказе.
events.on("contacts:submitted", () => {
    modal.render({
        content: successOrder.render({ costDescription: cart.getTotal() }),
    });
});

// При вводе в форму данных. Прочитать данные и записать в модель.
events.on(
    "form:changed",
    (data: {
        field: "payment" | "address" | "email" | "phone";
        value: string;
    }) => {
        switch (data.field) {
            case "payment":
                buyer.setBuyer({ payment: data.value as TPayment });
                break;
            case "address":
                buyer.setBuyer({ address: data.value });
                break;
            case "email":
                buyer.setBuyer({ email: data.value });
                break;
            case "phone":
                buyer.setBuyer({ phone: data.value });
                break;
        }
        console.log(buyer.getBuyer());
    },
);

// данные модели Buyer изменились. Перерисовать форму из актуальных данных модели.
events.on("buyer:changed", () => {
    const state = buyer.getBuyer();
    const errors = buyer.validateBuyer();
    // Ошибки показываем, только когда пользователь начал заполнять документ.
    // Используется 2 флага, сигнализирующие, что соответствующую форму начали заполнять
    const touchedPaymentAddress =
        state.payment !== null || state.address !== "";

    const touchedContacts = state.email !== null || state.phone !== null;
    console.log("touchedContacts:", touchedContacts, "state.email:", state.email, "state.phone:", state.phone)
    if (state.payment) {
        paymentAddressForm.render({ payment: state.payment });
    }
    if (state.address) {
        paymentAddressForm.render({ address: state.address });
    }
    paymentAddressForm.render({
        valid: !errors.payment && !errors.address,
        errors: touchedPaymentAddress
        ? `${errors.payment ?? ""} ${errors.address ?? ""}`
        : "",
    });

    if (state.email) {
        contactsForm.render({ email: state.email });
    }
    if (state.phone) {
        contactsForm.render({ phone: state.phone });
    }
    contactsForm.render({
        valid: !errors.email && !errors.phone,
        errors: touchedContacts ? `${errors.email ?? ""} ${errors.phone ?? ""}` : "",
    });
});

/* ===================== ТЕСТЫ ========================= */
/* ===================== ТЕСТЫ ========================= */
/* ===================== ТЕСТЫ ========================= */

// // создадим тестовый брокер событий
// const eventsTest = new EventEmitter();
// eventsTest.onAll(({ eventName, data }) => console.log(eventName, data));

// const products = new Products(eventsTest);
// console.log("Тестируем модель каталога товаров");

// //Наполняем католог моковыми данными
// products.setProducts(apiProducts.items);
// // Проверяем наличие данных в каталоге
// console.log("Все товары:", products.getProducts());

// // Проверяем доступ на изменение данных в каталоге, через метод getProducts()
// products.getProducts().forEach((product) => {
//     product.price = 0;
// });
// console.log(
//     "Попытались получить доступ к товарам и изменить данные",
//     products.getProducts(),
// );

// // Проверяем, что можно получить товар по ID
// console.log("Товар по id:", products.getProduct(apiProducts.items[0].id));

// // Устанавливаем товар для подробного изучения
// products.setSelectedProduct(apiProducts.items[1].id);

// // Проверяем товар, выбранный для подробного изучения
// console.log("Подробное описание товара:", products.getSelectedProduct());

// const cart = new Cart(eventsTest);
// console.log("Тестируем модель корзины товаров");

// // Добавим товары в корзину
// cart.addProduct(apiProducts.items[2]);
// cart.addProduct(apiProducts.items[3]);
// cart.addProduct(apiProducts.items[0]);

// // Проверяем наличие товаров в корзине
// console.log("Корзина товаров:", cart.getProducts());

// // Удалим товар из корзины
// cart.deleteProduct(apiProducts.items[3].id);

// // Проверим наличие товара в корзине
// console.log(
//     `Есть ли "${apiProducts.items[3].title}" в корзине:`,
//     cart.isInCart(apiProducts.items[3].id),
// );
// console.log(
//     `Есть ли "${apiProducts.items[0].title}" в корзине:`,
//     cart.isInCart(apiProducts.items[0].id),
// );

// // Узнаем количество товаров в корзине
// console.log("Количество товаров в корзине:", cart.getProductsCount());

// // Узнаем общую стоимость товаров в корзине
// console.log("Общая стоимость товаров в корзине:", cart.getTotal());

// // Очистим корзину
// cart.clear();
// console.log("Очистили корзину");

// // Проверим товары в корзине
// console.log("Пустая корзина:", cart.getProductsCount());

// // Тестируем модель покупателя
// const buyer = new Buyer(eventsTest);
// console.log("Тестируем модель покупателя");

// buyer.setBuyer({
//     payment: "CARD",
//     email: "test@ya.ru",
//     phone: "+79876543210",
//     address: "Russia",
// });

// // Проверяем работу валидации при валидных данных покупателя
// console.log(
//     "Валидация покупателя (все поля заполнены):",
//     buyer.validateBuyer(),
// );

// // Проверяем данные покупателя
// console.log("Покупатель:", buyer.getBuyer());

// // Изменим отдельные поля
// buyer.setBuyer({
//     payment: null,
//     address: "Moscow",
// });
// console.log("Покупатель с обновленными полями:", buyer.getBuyer());

// // Очищаем данные покупателя
// buyer.clear();

// //Проверяем работу валидации покупателя
// console.log("Валидация покупателя (все поля пустые):", buyer.validateBuyer());

// buyer.setBuyer({
//     payment: "CARD",
//     email: "  ",
//     phone: "+79876543210",
//     address: "",
// });

// console.log("Валидация покупателя:", buyer.validateBuyer());

// //  тестируем работу сервера
// console.log("Тестируем работу сервера");

// // создадим экземпляр класса Api
// const api = new Api(API_URL);

// const apiProductService = new ApiProductService(api);
// apiProductService
//     .getProducts()
//     .then((res: IProductsApiResponse) => {
//         console.log("Данные полученные с сервера", res.items);
//         products.setProducts(res.items);

//         // Выведем каталог товаров сохраненный в модели каталога
//         console.log(
//             "Каталог товаров, полученны со сервера и сохраненный в модели:",
//             products.getProducts(),
//         );
//     })
//     .catch((error) => {
//         console.log("Не удалось загрузить каталог товаров.", error);
//     });

// /* =============================================================================== */
// /* ==================== ТЕСТИРОВАНИЕ СЛОЯ ПРЕДСТАВЛЕНИЯ =========================== */
// /* =============================================================================== */

// const galleryElement = ensureElement<HTMLElement>(".gallery");

// // ----------------------- тестовая шапка -----------------------

// const headerTest = new Header(
//     ensureElement<HTMLElement>(".header"),
//     eventsTest,
// );
// headerTest.render({ counter: 3 });
// // ----------------------- тестовая карточка -----------------------

// // Клон шаблона → компонент → рендер с данными → на страницу.
// // const galleryCard = new GalleryProductCard(
// //     cloneTemplate<HTMLElement>("#card-catalog"),
// // );
// // gallery.replaceChildren(
// //     galleryCard.render({
// //         image: "/5_Dots.svg",
// //         title: "HEX-леденец",
// //         category: "другое",
// //         price: 1400,
// //     }),
// // );

// // ----------------------- тестовый каталог -----------------------

// // Фейковые данные «для отображения».
// const fakeGalleryCards = [
//     {
//         image: "/5_Dots.svg",
//         title: "+1 час в сутках",
//         category: "софт-скил",
//         price: 750,
//     },
//     {
//         image: "/Shell.svg",
//         title: "HEX-леденец",
//         category: "другое",
//         price: 1450,
//     },
//     {
//         image: "/Asterisk_2.svg",
//         title: "Мамка-таймер",
//         category: "софт-скил",
//         price: null,
//     },
// ];

// // На каждый набор данных: клон шаблона → компонент → рендер.
// const galleryCards = fakeGalleryCards.map((item) =>
//     new GalleryProductCard(cloneTemplate<HTMLElement>("#card-catalog"), {
//         onClick: () => console.log(`Выбрана карточка: ${item.title}`),
//     }).render(item),
// );

// // Каталог живёт в статичной разметке страницы.
// const gallery = new Gallery(galleryElement);

// // Отдаём готовые элементы каталогу.
// gallery.render({ catalog: galleryCards });

// // ----------------------- тестовое модальное окно -----------------------

// // Модалка живёт в статичной разметке страницы.
// const modalTest = new Modal(ensureElement<HTMLElement>("#modal-container"));

// // modalTest.open();

// // ----------------------- тестовая подробная карточка товара -----------------------

// // экземпляр подробной карточки
// const fullProductCardTest = new FullProductCard(
//     cloneTemplate<HTMLElement>("#card-preview"),
//     eventsTest,
// );

// // создадим элемент подробной карточки
// const previewCard = fullProductCardTest.render({
//     text: "Откройте эти куки, чтобы узнать, какой фреймворк вы должны изучить дальше.",
//     image: "/Soft_Flower.svg",
//     title: "Фреймворк куки судьбы",
//     category: "дополнительное",
//     price: 2500,
//     isInCart: false
// });

// // поместим подробную карточку в модальное окно
// modalTest.render({ content: previewCard });

// // ----------------------- тестовые карточки корзины -----------------------

// // мок данные для карточек корзины
// const cartProductMockData = [
//     {
//         title: "+1 час в сутках",
//         price: 750,
//     },
//     {
//         title: "HEX-леденец",
//         price: 1450,
//     },
//     {
//         title: "Мамка-таймер",
//         price: null,
//     },
//     {
//         title: "Фреймворк куки судьбы",
//         price: 2500,
//     },
// ];

// // создадим массив карточек товаров в корзине
// const cartProductCardsTest = cartProductMockData.map((item, index) => {
//     const card = new CartProductCard(
//         cloneTemplate<HTMLElement>("#card-basket"),
//         {
//             onDelete: () => {
//                 console.log(`Удаление товара из корзины: ${item.title}`);
//             },
//         },
//     );
//     return card.render({
//         index: index + 1,
//         title: item.title,
//         price: item.price,
//     });
// });

// // ----------------------- тестовая корзина -----------------------

// // создадим экземпляр корзины
// const cartViewTest = new CartView(
//     cloneTemplate<HTMLElement>("#basket"),
//     eventsTest,
// );

// // положим в корзину товары и сохраним это в элементе
// const cartViewTestElement = cartViewTest.render({
//     list: cartProductCardsTest,
//     total: 3000,
// });

// // положим элемент корзины в модальное окно
// modalTest.render({ content: cartViewTestElement });

// // ----------------------- тестовая форма выбора вида платежа и ввода адреса  -----------------------

// const paymentFormTest = new PaymentAddressForm(
//     cloneTemplate<HTMLElement>("#order"),
//     eventsTest,
// );

// modalTest.render({
//     content: paymentFormTest.render({
//         valid: false,
//         errors: "Выберите форму оплаты",
//     }),
// });

// // ----------------------- тестовая форма ввода контактов  -----------------------

// const contactsFormTest = new ContactsForm(
//     cloneTemplate<HTMLElement>("#contacts"),
//     eventsTest,
// );

// modalTest.render({
//     content: contactsFormTest.render({ valid: false, errors: "Введите email" }),
// });

// // ----------------------- тестовое сообщение об успешно созданном заказе  -----------------------

// const successOrderTest = new SuccessOrder(
//     cloneTemplate<HTMLElement>("#success"),
//     eventsTest,
// );

// modalTest.render({
//     content: successOrderTest.render({ costDescription: 10000 }),
// });
