import { ensureAllElements } from "../../utils/utils";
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

        const inputElements = ensureAllElements<HTMLInputElement>(
            ".form__input",
            this.container,
        );

        const emailElement = inputElements.find(
            (inputElement) => inputElement.name === "email",
        );
        if (emailElement) {
            this.emailElement = emailElement;
        } else {
            throw new Error("Не найден элемент email input");
        }

        const phoneElement = inputElements.find(
            (inputElement) => inputElement.name === "phone",
        );
        if (phoneElement) {
            this.phoneElement = phoneElement;
        } else {
            throw new Error("Не найден элемент phone input");
        }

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
