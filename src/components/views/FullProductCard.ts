import { Card } from "./Card";
import { ensureElement } from "../../utils/utils";
import { categoryMap } from "../../utils/constants";
import { IEvents } from "../base/Events";

// todo: вывести этот интерфейс из уже существующего интерфейса
interface IFullProductCardData {
    category: string;
    text: string;
    image: string;
    isInCart: boolean;
}

type TCategoryKey = keyof typeof categoryMap;

export class FullProductCard extends Card<IFullProductCardData> {
    protected categoryElement: HTMLElement;
    protected textElement: HTMLElement;
    protected addToCartButton: HTMLButtonElement;
    protected imageElement: HTMLImageElement;

    constructor(
        container: HTMLElement,
        protected events: IEvents,
    ) {
        super(container);

        this.categoryElement = ensureElement<HTMLElement>(
            ".card__category",
            this.container,
        );
        this.textElement = ensureElement<HTMLElement>(
            ".card__text",
            this.container,
        );
        this.addToCartButton = ensureElement<HTMLButtonElement>(
            ".card__button",
            this.container,
        );
        this.imageElement = ensureElement<HTMLImageElement>(
            ".card__image",
            this.container,
        );

        // клик по кнопке «В корзину»
        this.addToCartButton.addEventListener("click", () => {
            this.events.emit("card:submitted");
        });
    }

    protected set category(value: string) {
        this.categoryElement.textContent = value;
        for (const key in categoryMap) {
            this.categoryElement.classList.toggle(
                categoryMap[key as TCategoryKey],
                key === value,
            );
        }
    }
    protected set text(value: string) {
        this.textElement.textContent = value;
    }

    protected set image(source: string) {
        super.setImage(this.imageElement, source, this.title);
    }

    // в зависимости от того находится ли товар в корзине, его можно либо добавить, либо удалить из корзины
    protected set isInCart(value: boolean) {
        if(value) {
            this.addToCartButton.textContent = "Удалить из корзины";
        } else {
            this.addToCartButton.textContent = "Купить";
        }
    }

    // переопределим сеттер, так как кнопка добавления товара в корзу должны быть не активной, если цена = null
    protected set price(value: number | null) {
        if (value !== null) {
            this.priceElement.textContent = `${value} синапсов`;
            this.addToCartButton.disabled = false;
        } else {
            this.priceElement.textContent = "Недоступно";
            this.addToCartButton.disabled = true;
        }
    }
}
