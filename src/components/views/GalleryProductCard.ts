import { Card } from "./Card";
import { ensureElement } from "../../utils/utils";
import { categoryMap } from "../../utils/constants";

// todo: вывести этот интерфейс из уже существующего интерфейса
interface IGalleryProductCardData {
    category: string;
    image: string;
}

type TCategoryKey = keyof typeof categoryMap;

interface IGalleryProductCardActions {
    onClick: () => void; // клик по карточке
}

export class GalleryProductCard extends Card<IGalleryProductCardData> {
    protected categotyElement: HTMLElement;
    protected imageElement: HTMLImageElement;

    constructor(container: HTMLElement, actions?: IGalleryProductCardActions) {
        super(container);

        this.categotyElement = ensureElement<HTMLElement>(
            ".card__category",
            this.container,
        );

        this.imageElement = ensureElement<HTMLImageElement>(
            ".card__image",
            this.container,
        );

        // Клик по телу карточки → подробная карточка о товаре.
        if (actions?.onClick) {
            this.container.addEventListener("click", actions.onClick);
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

    protected set image(source: string) {
        super.setImage(this.imageElement, source, this.titleElement.textContent);
        console.log("this.title", this.title)
    }
}
