import { Component } from "../base/Component";
import { ensureElement } from "../../utils/utils";
import { IEvents } from "../base/Events";

// todo: вывести этот интерфейс из уже существующего интерфейса
interface ICartViewData {
    list: HTMLElement[];
    total: number;
}

export class CartView extends Component<ICartViewData> {
    protected listElement: HTMLElement;
    protected totalElement: HTMLElement;
    protected placeOrderButton: HTMLButtonElement;

    constructor(
        container: HTMLElement,
        protected events: IEvents,
    ) {
        super(container);

        this.listElement = ensureElement<HTMLElement>(
            ".basket__list",
            this.container,
        );
        this.totalElement = ensureElement<HTMLElement>(
            ".basket__price",
            this.container,
        );
        this.placeOrderButton = ensureElement<HTMLButtonElement>(
            ".basket__button",
            this.container,
        );

        this.placeOrderButton.addEventListener("click", () => {
            this.events.emit("cart:bought");
        });
    }

    protected set list(items: HTMLElement[]) {
        this.listElement.replaceChildren(...items);
    }

    // Общая стоимость корзины. Если в корзине нет товаров, кнопка "Оформить" заблокирована
    protected set total(value: number) {
        this.totalElement.textContent = `${value} синапсов`;
        if (value === 0) {
            this.placeOrderButton.disabled = true;
        } else {
            this.placeOrderButton.disabled = false;
        }
    }
}
