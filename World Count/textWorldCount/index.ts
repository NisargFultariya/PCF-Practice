import { IInputs, IOutputs } from "./generated/ManifestTypes";

export class textWorldCount implements ComponentFramework.StandardControl<IInputs, IOutputs> {
    private _container: HTMLDivElement;
    private _textArea: HTMLTextAreaElement;
    private _infoContainer: HTMLDivElement;
    private _currentCountSpan: HTMLSpanElement;
    private _limitInfoSpan: HTMLSpanElement;
    private _progressBar: HTMLDivElement;
    private _progressContainer: HTMLDivElement;
    
    private _notifyOutputChanged: () => void;
    private _value = "";
    private _charLimit = 500;

    /**
     * Used to initialize the control instance.
     */
    public init(
        context: ComponentFramework.Context<IInputs>,
        notifyOutputChanged: () => void,
        state: ComponentFramework.Dictionary,
        container: HTMLDivElement
    ): void {
        this._notifyOutputChanged = notifyOutputChanged;
        
        // Root container
        this._container = document.createElement("div");
        this._container.classList.add("word-count-root");

        // Text Area
        this._textArea = document.createElement("textarea");
        this._textArea.classList.add("pcf-text-area");
        this._textArea.placeholder = "Enter your text here...";
        this._textArea.addEventListener("input", this.onTextAreaInput.bind(this));

        // Info Container (holds count and limit)
        this._infoContainer = document.createElement("div");
        this._infoContainer.classList.add("info-container");

        this._currentCountSpan = document.createElement("span");
        this._currentCountSpan.classList.add("current-count");
        this._currentCountSpan.innerText = "Character Count: 0";

        this._limitInfoSpan = document.createElement("span");
        this._limitInfoSpan.classList.add("limit-info");
        this._limitInfoSpan.innerText = `Limit: ${this._charLimit} characters`;

        this._infoContainer.appendChild(this._currentCountSpan);
        this._infoContainer.appendChild(this._limitInfoSpan);

        // Progress Bar
        this._progressContainer = document.createElement("div");
        this._progressContainer.classList.add("progress-container");

        this._progressBar = document.createElement("div");
        this._progressBar.classList.add("progress-bar");
        this._progressContainer.appendChild(this._progressBar);

        // Assemble pieces
        this._container.appendChild(this._textArea);
        this._container.appendChild(this._infoContainer);
        this._container.appendChild(this._progressContainer);

        container.appendChild(this._container);

        // Sync with initial value
        if (context.parameters.textValue.raw) {
            this._value = context.parameters.textValue.raw;
            this._textArea.value = this._value;
            this.updateCounter();
        }
    }

    /**
     * Handles text area input events.
     */
    private onTextAreaInput(event: Event): void {
        this._value = (event.target as HTMLTextAreaElement).value;
        this.updateCounter();
        this._notifyOutputChanged();
    }

    /**
     * Updates the character count display and progress bar.
     */
    private updateCounter(): void {
        const count = this._value.length;
        
        this._currentCountSpan.innerText = `Character Count: ${count}`;
        
        const percentage = Math.min((count / this._charLimit) * 100, 100);
        this._progressBar.style.width = `${percentage}%`;

        // Update styles based on count
        this._progressBar.classList.remove("limit-warning", "limit-reached");
        this._currentCountSpan.classList.remove("limit-warning", "limit-reached");
        this._textArea.style.borderColor = "";

        if (count >= this._charLimit) {
            this._progressBar.classList.add("limit-reached");
            this._currentCountSpan.classList.add("limit-reached");
            this._currentCountSpan.classList.add("pop");
            // Highlight text area if limit exceeded
            this._textArea.style.borderColor = "#d13438";
            setTimeout(() => this._currentCountSpan.classList.remove("pop"), 300);
        } else if (count >= this._charLimit * 0.8) {
            this._progressBar.classList.add("limit-warning");
            this._currentCountSpan.classList.add("limit-warning");
        }
    }

    /**
     * Called when any value in the property bag has changed.
     */
    public updateView(context: ComponentFramework.Context<IInputs>): void {
        const newValue = context.parameters.textValue.raw || "";
        if (this._value !== newValue) {
            this._value = newValue;
            this._textArea.value = this._value;
            this.updateCounter();
        }
    }

    /**
     * It is called by the framework prior to a control receiving new data.
     */
    public getOutputs(): IOutputs {
        return {
            textValue: this._value
        };
    }

    /**
     * Called when the control is to be removed from the DOM tree.
     */
    public destroy(): void {
        this._textArea.removeEventListener("input", this.onTextAreaInput.bind(this));
    }
}

