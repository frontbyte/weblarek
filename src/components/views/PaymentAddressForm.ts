import { ensureElement, ensureAllElements } from "../../utils/utils";
import { Form } from "./Form";
import { IEvents } from "../base/Events";
import { TPayment } from "../../types";

interface IPaymentAddressFormData {
    payment: TPayment;
    address: string;
}

export class PaymentAddressForm extends Form<IPaymentAddressFormData> {
    protected paymentButtons: HTMLButtonElement[];
    protected addressElement: HTMLInputElement;

    constructor(
        container: HTMLElement,
        protected events: IEvents,
    ) {
        super(container);

        this.paymentButtons = ensureAllElements<HTMLButtonElement>(
            ".order__buttons .button",
            this.container,
        );

        this.addressElement = ensureElement<HTMLInputElement>(
            ".form__input[name=address]",
            this.container,
        );

        // Submit — клик по кнопке далее на форме с видом платежа и адресом.
        this.container.addEventListener("submit", (event) => {
            event.preventDefault();
            this.events.emit("payment:submitted");
        });

        // Кнопки-переключатели: при клике View только сообщает о выборе.
        // Активный класс выставит сеттер payment ПОСЛЕ сохранения в модели.
        this.paymentButtons.forEach((button) => {
            button.addEventListener("click", () => {
                this.events.emit("form:changed", {
                    field: "payment",
                    value: button.name,
                });
            });
        });

        // Поле address.
        this.addressElement.addEventListener("input", () => {
            this.events.emit("form:changed", {
                field: "address",
                value: this.addressElement.value,
            });
        });
    }

    protected set payment(value: TPayment | null) {
        this.paymentButtons.forEach((button) => {
            button.classList.toggle("button_alt-active", button.name === value);
        });
    }

    protected set address(value: string) {
        this.addressElement.value = value;
    }
}
