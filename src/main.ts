import "./scss/styles.scss";

// подключение API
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
import { Gallery } from "./components/views/Gallery";
import { GalleryProductCard } from "./components/views/GalleryProductCard";
import { Modal } from "./components/views/Modal";
import { FullProductCard } from "./components/views/FullProductCard";
import { CartView } from "./components/views/CartView";
import { CartProductCard } from "./components/views/CartProductCard";
import { PaymentAddressForm } from "./components/views/PaymentAddressForm";
import { ContactsForm } from "./components/views/ContactsForm";
import { SuccessOrder } from "./components/views/SuccessOrder";

// подключение утилит
import { ensureElement, cloneTemplate } from "./utils/utils";

/* -------Участники-------------- */

// создадим брокер событий один на всё приложение
const events = new EventEmitter();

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
        // поместим данные о товарах в модель Products
        products.setProducts(
            res.items.map((item) => {
                // сразу перезапишем краткие ссылки на источник изображения на полные
                return Object.assign(item, { image: CDN_URL + item.image });
            }),
        );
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
        // запомним в константе, наличие товара в корзине
        const isInCart = cart.isInCart(selectedProduct.id);

        // если цена null, то добавить товар в корзину нельзя, кнопка не доступна
        const buttonDisabled = !selectedProduct.price;

        let buttonText: string;
        // Отображение и действие кнопки меняется в зависимости от доступности кнопки и от наличия товара в корзине.
        // Если не в корзине - текст кнопки "Купить", иначе Удалить из корзины"
        if (buttonDisabled) {
            buttonText = "Недоступно";
        } else {
            buttonText = isInCart ? "Удалить из корзины" : "Купить";
        }
        modal.render({
            content: fullProductCard.render({
                title: selectedProduct.title,
                price: selectedProduct.price,
                category: selectedProduct.category,
                text: selectedProduct.description,
                image: selectedProduct.image,
                buttonText: buttonText,
                buttonDisabled: buttonDisabled,
            }),
        });
    }
});

// клик по кнопке "Купит"/"Удалить из корзины" на карточке с подробной информацией о товаре.
// Добавить/удалить товар из корзины, который был выбран для просмотра подробного описания и закрыть модалку.
events.on("card:submitted", () => {
    const selectedProduct = products.getSelectedProduct();
    if (selectedProduct) {
        // наличие товара в корзине
        const isInCart = cart.isInCart(selectedProduct.id);

        // Действие кнопки меняется в зависимости от наличия товара в корзине.
        // Если не в корзине - кнопка добавляет товар в нее, иначе удаляет
        if (!isInCart) {
            cart.addProduct(selectedProduct);
        } else {
            cart.deleteProduct(selectedProduct.id);
        }
    }
    modal.close();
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

    if (state.payment) {
        paymentAddressForm.render({ payment: state.payment });
    }
    if (state.address) {
        paymentAddressForm.render({ address: state.address });
    }
    paymentAddressForm.render({
        valid: !errors.payment && !errors.address,
        errors: touchedPaymentAddress
            ? [errors.payment, errors.address].filter(Boolean).join("; ")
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
        errors: touchedContacts
            ? [errors.email, errors.phone].filter(Boolean).join("; ")
            : "",
    });
});

// клик по кнопке оплатить на форме "контакты".
// Отправить данные о заказе на сервер и в случае успеха вывод модального окна с информацией об успешном заказе.
events.on("contacts:submitted", () => {
    // отправка даных о заказе на сервер и получение подтверждения об успешном заказе
    const buyerData = buyer.getBuyer();
    const total = cart.getTotal();
    const itemIds = cart.getProducts().map((item) => item.id);
    if (Object.keys(buyer.validateBuyer()).length === 0) {
        apiProductService
            .postOrder({
                payment: buyerData.payment!,
                email: buyerData.email!,
                phone: buyerData.phone!,
                address: buyerData.address!,
                total: total,
                items: itemIds,
            })
            .then((resOrder) => {
                modal.render({
                    content: successOrder.render({
                        costDescription: resOrder.total,
                    }),
                });
                cart.clear();
                buyer.clear();
            }).catch((error) => console.log("Ошибка отправки данных заказа на сервер", error));
    }
});

// клик по кнопке "За новыми покупками!". Закрытие модального окна и подтверждение покупки
events.on("order:closed", () => {
    modal.close();
});
