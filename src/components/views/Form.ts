import { ensureElement } from "../../utils/utils";
import { Component } from "../base/Component";

interface IFormData {
    errors: string;
    valid: boolean;
}

export abstract class Form<T = object> extends Component<IFormData & T> {
    protected submitButton: HTMLButtonElement;
    protected errorsElement: HTMLElement;

    constructor(container: HTMLElement) {
        super(container);

        this.submitButton = ensureElement<HTMLButtonElement>(
            ".modal__actions .button",
            this.container,
        );
        this.errorsElement = ensureElement<HTMLElement>(
            ".form__errors",
            this.container,
        );
    }

    protected set errors(value: string) {
        this.errorsElement.textContent = value;
    }

    protected set valid(value: boolean) {
        this.submitButton.disabled = !value;
    }
}
