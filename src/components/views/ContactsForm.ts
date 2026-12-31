import { ensureAllElements, ensureElement } from "../../utils/utils";
import { Form } from "./Form";
import { IEvents } from "../base/Events";

interface IContactsFormData {
    email: string;
    phone: string;
}

export class ContactsForm extends Form<IContactsFormData> {
    protected emailElement: HTMLInputElement;
    protected phoneElement: HTMLInputElement;

    constructor(
        container: HTMLElement,
        protected events: IEvents,
    ) {
        super(container);

        this.emailElement = ensureElement<HTMLInputElement>(".form__input[name=email]", this.container);
        this.phoneElement = ensureElement<HTMLInputElement>(".form__input[name=phone]", this.container);

        // Submit — клик по кнопке оплатить на форме "контакты".
        this.container.addEventListener("submit", (event) => {
            event.preventDefault();
            this.events.emit("contacts:submitted");
        });

        // Поле email — на каждый ввод уведомляем презентер.
        this.emailElement.addEventListener("input", () => {
            this.events.emit("form:changed", {
                field: "email",
                value: this.emailElement.value,
            });
        });

        // Поле phone.
        this.phoneElement.addEventListener("input", () => {
            this.events.emit("form:changed", {
                field: "phone",
                value: this.phoneElement.value,
            });
        });
    }

    protected set email(value: string) {
        this.emailElement.value = value;
    }

    protected set phone(value: string) {
        this.phoneElement.value = value;
    }
}
