import { Card } from "./Card";
import { ensureElement } from "../../utils/utils";
import { categoryMap } from "../../utils/constants";

// todo: вывести этот интерфейс из уже существующего интерфейса
interface IFullProductCardData {
    category: string;
    text: string;
    image: string;
}

type TCategoryKey = keyof typeof categoryMap;

interface IFullProductCardActions {
    onAdd: () => void; // клик по кнопке «В корзину»
}

export class FullProductCard extends Card<IFullProductCardData> {
    protected categotyElement: HTMLElement;
    protected textElement: HTMLElement;
    protected addToCartButton: HTMLButtonElement;
    protected imageElement: HTMLImageElement;

    constructor(container: HTMLElement, actions?: IFullProductCardActions) {
        super(container);

        this.categotyElement = ensureElement<HTMLElement>(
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
        if (actions?.onAdd) {
            this.addToCartButton.addEventListener("click", actions.onAdd);
        }
    }

    protected set category(value: string) {
        this.categotyElement.textContent = value;
        for (const key in categoryMap) {
            this.categotyElement.classList.toggle(
                categoryMap[key as TCategoryKey],
                key === value,
            );
        }
    }
    protected set text(value: string) {
        this.textElement.textContent = value;
    }

    protected set image(source: string) {
        super.setImage(this.imageElement, source, this.title)
    }
}
