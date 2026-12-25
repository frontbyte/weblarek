import { Component } from "../base/Component";
import { ensureElement } from "../../utils/utils";
import { IEvents } from "../base/Events";

// todo: вывести этот интерфейс из уже существующего интерфейса
interface ISuccessOrderData {
    costDescription: number;
}

export class SuccessOrder extends Component<ISuccessOrderData> {
    protected closeSuccessButton: HTMLButtonElement;
    protected costDescriptionElement: HTMLElement;

    constructor(
        container: HTMLElement,
        protected events: IEvents,
    ) {
        super(container);

        this.closeSuccessButton = ensureElement<HTMLButtonElement>(
            ".order-success__close",
            this.container,
        );
        this.costDescriptionElement = ensureElement<HTMLElement>(
            ".order-success__description",
            this.container,
        );

        this.closeSuccessButton.addEventListener("click", () => {
            this.events.emit("order:closed");
        });
    }

    protected set costDescription(value: number) {
        // todo: при закрытии окна, нужно очистить эти данные?
        this.costDescriptionElement.textContent = `Списано ${value} синапсов`
    }
}
