import {IInputs, IOutputs} from "./generated/ManifestTypes";

export class TicTacToe implements ComponentFramework.StandardControl<IInputs, IOutputs> {
    
    private notifyOutputChanged: () => void;
    private container: HTMLDivElement;
    private context: ComponentFramework.Context<IInputs>;
    
    // Game state
    private board: string[] = ['', '', '', '', '', '', '', '', ''];
    private currentPlayer: 'X' | 'O' = 'X';
    private gameOver: boolean = false;
    private winner: string | null = null;
    
    // Player info
    private player1Name: string = '';
    private player2Name: string = '';
    private player1Id: string = '';
    private player2Id: string = '';
    
    // UI elements
    private cellElements: HTMLDivElement[] = [];
    private statusElement: HTMLDivElement | null = null;
    
    constructor() {}

    public init(context: ComponentFramework.Context<IInputs>, notifyOutputChanged: () => void, state: ComponentFramework.Dictionary, container: HTMLDivElement): void {
        this.context = context;
        this.notifyOutputChanged = notifyOutputChanged;
        this.container = container;
        
        // Get player information from lookup fields
        const player1 = context.parameters.player1.raw;
        const player2 = context.parameters.player2.raw;
        
        if (player1 && player1.length > 0) {
            this.player1Name = player1[0].name || 'Player 1';
            this.player1Id = player1[0].id || '';
        } else {
            this.player1Name = 'Player 1';
        }
        
        if (player2 && player2.length > 0) {
            this.player2Name = player2[0].name || 'Player 2';
            this.player2Id = player2[0].id || '';
        } else {
            this.player2Name = 'Player 2';
        }
        
        // Build the UI
        this.render();
    }

    public updateView(context: ComponentFramework.Context<IInputs>): void {
        // Update player info if changed
        const player1 = context.parameters.player1.raw;
        const player2 = context.parameters.player2.raw;
        
        if (player1 && player1.length > 0) {
            this.player1Name = player1[0].name || 'Player 1';
        }
        
        if (player2 && player2.length > 0) {
            this.player2Name = player2[0].name || 'Player 2';
        }
        
        // Update status display
        if (this.statusElement) {
            this.updateStatus();
        }
    }

    private render(): void {
        this.container.innerHTML = '';
        this.cellElements = [];
        
        // Create main wrapper
        const wrapper = document.createElement('div');
        wrapper.className = 'ttt-wrapper';
        
        // Create title
        const title = document.createElement('div');
        title.className = 'ttt-title';
        title.textContent = 'TIC TAC TOE';
        wrapper.appendChild(title);
        
        // Create status/turn display
        this.statusElement = document.createElement('div');
        this.statusElement.className = 'ttt-status';
        this.updateStatus();
        wrapper.appendChild(this.statusElement);
        
        // Create player info
        const playerInfo = document.createElement('div');
        playerInfo.className = 'ttt-player-info';
        
        const p1Info = document.createElement('div');
        p1Info.className = `ttt-player-badge ${this.currentPlayer === 'X' ? 'active' : ''}`;
        p1Info.innerHTML = `
            <div class="player-symbol">X</div>
            <div class="player-name">${this.player1Name}</div>
        `;
        
        const p2Info = document.createElement('div');
        p2Info.className = `ttt-player-badge ${this.currentPlayer === 'O' ? 'active' : ''}`;
        p2Info.innerHTML = `
            <div class="player-symbol">O</div>
            <div class="player-name">${this.player2Name}</div>
        `;
        
        playerInfo.appendChild(p1Info);
        playerInfo.appendChild(p2Info);
        wrapper.appendChild(playerInfo);
        
        // Create game board
        const board = document.createElement('div');
        board.className = 'ttt-board';
        
        for (let i = 0; i < 9; i++) {
            const cell = document.createElement('div');
            cell.className = 'ttt-cell';
            cell.dataset.index = i.toString();
            cell.textContent = this.board[i];
            
            // Add click handler
            cell.addEventListener('click', () => this.handleCellClick(i));
            
            board.appendChild(cell);
            this.cellElements.push(cell);
        }
        
        wrapper.appendChild(board);
        
        // Create reset button
        const resetBtn = document.createElement('button');
        resetBtn.className = 'ttt-reset-btn';
        resetBtn.textContent = 'New Game';
        resetBtn.addEventListener('click', () => this.resetGame());
        wrapper.appendChild(resetBtn);
        
        this.container.appendChild(wrapper);
        this.updateBoardDisplay();
    }

    private handleCellClick(index: number): void {
        // Don't allow clicks if game is over or cell is already filled
        if (this.gameOver || this.board[index] !== '') {
            return;
        }
        
        // Only allow current player to click
        const isPlayer1Turn = this.currentPlayer === 'X';
        // You can add additional validation here if needed
        
        // Place mark on board
        this.board[index] = this.currentPlayer;
        this.cellElements[index].textContent = this.currentPlayer;
        this.cellElements[index].classList.add(`player-${this.currentPlayer}`);
        
        // Check for winner
        this.checkWinner();
        
        // Switch player
        if (!this.gameOver) {
            this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';
        }
        
        this.updateBoardDisplay();
        this.updateStatus();
        this.notifyOutputChanged();
    }

    private checkWinner(): void {
        const winningCombinations = [
            [0, 1, 2],
            [3, 4, 5],
            [6, 7, 8],
            [0, 3, 6],
            [1, 4, 7],
            [2, 5, 8],
            [0, 4, 8],
            [2, 4, 6]
        ];
        
        for (let combo of winningCombinations) {
            const [a, b, c] = combo;
            if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
                this.gameOver = true;
                this.winner = this.board[a];
                
                // Highlight winning cells
                this.cellElements[a].classList.add('winner');
                this.cellElements[b].classList.add('winner');
                this.cellElements[c].classList.add('winner');
                
                return;
            }
        }
        
        // Check for draw
        if (this.board.every(cell => cell !== '')) {
            this.gameOver = true;
            this.winner = 'draw';
        }
    }

    private updateBoardDisplay(): void {
        this.cellElements.forEach((cell, index) => {
            cell.textContent = this.board[index];
            cell.classList.remove('player-X', 'player-O');
            
            if (this.board[index] === 'X') {
                cell.classList.add('player-X');
            } else if (this.board[index] === 'O') {
                cell.classList.add('player-O');
            }
        });
    }

    private updateStatus(): void {
        if (!this.statusElement) return;
        
        if (this.gameOver) {
            if (this.winner === 'draw') {
                this.statusElement.textContent = "🎯 It's a Draw!";
                this.statusElement.classList.add('draw');
            } else {
                const winnerName = this.winner === 'X' ? this.player1Name : this.player2Name;
                this.statusElement.textContent = `🎉 ${winnerName} Wins!`;
                this.statusElement.classList.add('winner');
            }
        } else {
            const currentPlayerName = this.currentPlayer === 'X' ? this.player1Name : this.player2Name;
            this.statusElement.textContent = `${currentPlayerName}'s Turn (${this.currentPlayer})`;
            this.statusElement.classList.remove('winner', 'draw');
        }
    }

    private resetGame(): void {
        this.board = ['', '', '', '', '', '', '', '', ''];
        this.currentPlayer = 'X';
        this.gameOver = false;
        this.winner = null;
        this.render();
        this.notifyOutputChanged();
    }

    public getOutputs(): IOutputs {
        return {
            gameState: JSON.stringify({
                board: this.board,
                currentPlayer: this.currentPlayer,
                gameOver: this.gameOver,
                winner: this.winner
            })
        };
    }

    public destroy(): void {
        this.container.innerHTML = '';
    }
}
