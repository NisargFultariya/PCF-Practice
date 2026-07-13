import { IInputs, IOutputs } from "./generated/ManifestTypes";

export class TicTacToeBoard implements ComponentFramework.StandardControl<IInputs, IOutputs> {
    private container: HTMLDivElement;
    private statusElement: HTMLDivElement;
    private boardElement: HTMLDivElement;
    private resetBtn: HTMLButtonElement;
    private cells: HTMLDivElement[] = [];

    private boardState: string[] = Array(9).fill('');
    private currentPlayer: 'X' | 'O' = 'X';
    private isGameOver = false;
    private notifyOutputChanged: () => void;
    private context: ComponentFramework.Context<IInputs>;

    constructor() {
        // Empty
    }

    public init(
        context: ComponentFramework.Context<IInputs>,
        notifyOutputChanged: () => void,
        state: ComponentFramework.Dictionary,
        container: HTMLDivElement
    ): void {
        this.context = context;
        this.notifyOutputChanged = notifyOutputChanged;
        this.container = container;

        const mainContainer = document.createElement("div");
        mainContainer.classList.add("tictactoe-container");

        this.statusElement = document.createElement("div");
        this.statusElement.classList.add("tictactoe-status");
        this.statusElement.innerText = "Player X's Turn";

        this.boardElement = document.createElement("div");
        this.boardElement.classList.add("tictactoe-board");

        for (let i = 0; i < 9; i++) {
            const cell = document.createElement("div");
            cell.classList.add("tictactoe-cell");
            cell.addEventListener("click", () => this.onCellClick(i));
            this.boardElement.appendChild(cell);
            this.cells.push(cell);
        }

        this.resetBtn = document.createElement("button");
        this.resetBtn.classList.add("tictactoe-reset");
        this.resetBtn.innerText = "Reset Game";
        this.resetBtn.addEventListener("click", this.resetGame.bind(this));

        mainContainer.appendChild(this.statusElement);
        mainContainer.appendChild(this.boardElement);
        mainContainer.appendChild(this.resetBtn);

        this.container.appendChild(mainContainer);

        // Load existing state if available
        if (context.parameters.boardState && context.parameters.boardState.raw) {
            try {
                const savedState = JSON.parse(context.parameters.boardState.raw);
                if (savedState && savedState.board && Array.isArray(savedState.board)) {
                    this.boardState = savedState.board;
                    this.currentPlayer = savedState.currentPlayer || 'X';
                    this.isGameOver = savedState.isGameOver || false;
                }
            } catch (e) {
                // JSON parse failed, start fresh
            }
        }
        
        this.renderBoard();
        this.checkWinner();
    }

    private onCellClick(index: number): void {
        if (this.boardState[index] !== '' || this.isGameOver) {
            return;
        }

        this.boardState[index] = this.currentPlayer;
        this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';
        
        this.renderBoard();
        this.checkWinner();
        
        this.notifyOutputChanged();
    }

    private checkWinner(): void {
        const winningCombinations = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
            [0, 4, 8], [2, 4, 6]             // Diagonals
        ];

        let hasWinner = false;
        let winnerName = '';

        for (const combo of winningCombinations) {
            const [a, b, c] = combo;
            if (this.boardState[a] && this.boardState[a] === this.boardState[b] && this.boardState[a] === this.boardState[c]) {
                hasWinner = true;
                winnerName = this.boardState[a];
                break;
            }
        }

        if (hasWinner) {
            this.isGameOver = true;
            this.statusElement.innerText = `Player ${winnerName} Wins!`;
        } else if (!this.boardState.includes('')) {
            this.isGameOver = true;
            this.statusElement.innerText = "It's a Draw!";
        } else {
            this.statusElement.innerText = `Player ${this.currentPlayer}'s Turn`;
        }
    }

    private renderBoard(): void {
        for (let i = 0; i < 9; i++) {
            this.cells[i].innerText = this.boardState[i];
            this.cells[i].className = 'tictactoe-cell'; // Reset classes
            if (this.boardState[i] === 'X') {
                this.cells[i].classList.add('x');
            } else if (this.boardState[i] === 'O') {
                this.cells[i].classList.add('o');
            }
        }
    }

    private resetGame(): void {
        this.boardState = Array(9).fill('');
        this.currentPlayer = 'X';
        this.isGameOver = false;
        this.renderBoard();
        this.statusElement.innerText = `Player X's Turn`;
        this.notifyOutputChanged();
    }

    public updateView(context: ComponentFramework.Context<IInputs>): void {
        // Ignore external updates for now to keep local state stable during the game
    }

    public getOutputs(): IOutputs {
        return {
            boardState: JSON.stringify({
                board: this.boardState,
                currentPlayer: this.currentPlayer,
                isGameOver: this.isGameOver
            })
        };
    }

    public destroy(): void {
        // Cleanup if necessary
    }
}
