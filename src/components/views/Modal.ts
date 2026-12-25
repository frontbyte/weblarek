import { Component } from "../base/Component";
import { ensureElement } from "../../utils/utils";

// todo: вывести этот интерфейс из уже существующего интерфейса
interface IModalData {
    content: HTMLElement;
}

export class Modal extends Component<IModalData> {
    protected contentElement: HTMLElement;
    protected closeButtonElement: HTMLButtonElement;
    protected windowElement: HTMLElement;

    constructor(container: HTMLElement) {
        super(container);

        this.contentElement = ensureElement<HTMLElement>(
            ".modal__content",
            this.container,
        );
        this.closeButtonElement = ensureElement<HTMLButtonElement>(
            ".modal__close",
            this.container,
        );
        this.windowElement = ensureElement<HTMLElement>(
            ".modal__container",
            this.container,
        );

        this.closeButtonElement.addEventListener(
            "click",
            this.close.bind(this),
        );
        this.container.addEventListener("click", this.close.bind(this));
        this.windowElement.addEventListener("click", (event) =>
            event.stopPropagation(),
        );
    }

    protected set content(item: HTMLElement) {
        this.contentElement.replaceChildren(item);
    }

    open(): void {
        this.container.classList.add("modal_active");
    }

    close(): void {
        this.container.classList.remove("modal_active");
        this.contentElement.replaceChildren();
    }

    render(data: IModalData): HTMLElement {
        super.render(data);
        this.open();
        return this.container;
    }
}
