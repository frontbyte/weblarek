import { Card } from "./Card";
import { ensureElement } from "../../utils/utils";

interface ICartProductCardData {
    index: number;
}

interface ICartProductCardActions {
    onDelete: () => void; // клик по кнопке «удалить»
}

export class CartProductCard extends Card<ICartProductCardData> {
    protected indexElement: HTMLElement;
    protected deleteButton: HTMLButtonElement;

    constructor(container: HTMLElement, actions?: ICartProductCardActions) {
        super(container);

        this.indexElement = ensureElement<HTMLElement>(
            ".basket__item-index",
            this.container,
        );
        this.deleteButton = ensureElement<HTMLButtonElement>(
            ".basket__item-delete",
            this.container,
        );

        // клик по кнопке «удалить»
        if (actions?.onDelete) {
            this.deleteButton.addEventListener("click", actions.onDelete);
        }
    }

    protected set index(value: number) {
        this.indexElement.textContent = String(value);
    }
}
