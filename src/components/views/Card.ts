import { ensureElement } from "../../utils/utils";
import { Component } from "../base/Component";

// todo: вывести этот интерфейс из уже существующего интерфейса
export interface ICardData {
    title: string;
    price: number | null;
}

export abstract class Card<T = object> extends Component<ICardData & T> {
    protected titleElement: HTMLElement;
    protected priceElement: HTMLElement;

    constructor(container: HTMLElement) {
        super(container);

        this.titleElement = ensureElement<HTMLElement>(
            ".card__title",
            this.container,
        );
        this.priceElement = ensureElement<HTMLElement>(
            ".card__price",
            this.container,
        );
    }

    // Сеттеры protected: снаружи компонент обновляется только через render().
    protected set title(value: string) {
        this.titleElement.textContent = value;
    }

    protected set price(value: number | null) {
        if (value !== null) {
            this.priceElement.textContent = `${value} синапсов`;
        } else {
            this.priceElement.textContent = "Недоступно";
        }
    }
}
