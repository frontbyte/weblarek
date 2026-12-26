import { Component } from "../base/Component";
import { ensureElement } from "../../utils/utils";
import { IEvents } from "../base/Events";

// todo: вывести этот интерфейс из уже существующего интерфейса
interface IHeaderData {
    counter: number;
}

export class Header extends Component<IHeaderData> {
    protected cartButton: HTMLButtonElement;
    protected counterElement: HTMLElement;

    constructor(container: HTMLElement, protected events: IEvents) {
        super(container);

        this.cartButton = ensureElement<HTMLButtonElement>(".header__basket", this.container);
        this.counterElement = ensureElement<HTMLElement>(".header__basket-counter", this.container);

        this.cartButton.addEventListener('click', () => {
            this.events.emit('cart:opened')
        })
    }

    protected set counter(value: number) {
        this.counterElement.textContent = String(value);
    }
}
