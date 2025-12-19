const setupDiv = document.getElementById("setup");
const startBtn = document.getElementById("startBtn");
const playerAInput = document.getElementById("playerA");
const playerBInput = document.getElementById("playerB");
const rowsInput = document.getElementById("rows");
const colsInput = document.getElementById("cols");

const playerInfoDiv = document.getElementById("player-info");
const playerANameSpan = document.getElementById("playerAName");
const playerBNameSpan = document.getElementById("playerBName");
const scoreASpan = document.getElementById("scoreA");
const scoreBSpan = document.getElementById("scoreB");
const status = document.getElementById("status");
const resetBtn = document.getElementById("resetBtn");
const newGameBtn = document.getElementById("newGameBtn");

const gameContainer = document.getElementById("game-container");

let playerA = "", playerB = "";
let currentPlayer = "A";
let scoreA = 0, scoreB = 0;
let gameActive = false, vsComputer = false;
let board = [];
let rows = 3, cols = 3;

// Start Game
startBtn.addEventListener("click",()=>{
    if(playerAInput.value.trim()==="" || rowsInput.value.trim()==="" || colsInput.value.trim()===""){
        alert("Enter all details!");
        return;
    }

    playerA = playerAInput.value.trim();
    playerB = playerBInput.value.trim() === "" ? "Computer" : playerBInput.value.trim();
    vsComputer = (playerB === "Computer");
    rows = parseInt(rowsInput.value);
    cols = parseInt(colsInput.value);

    // Change input text colors
    playerAInput.style.color = "blue";
    playerBInput.style.color = "green";

    playerANameSpan.textContent = playerA;
    playerBNameSpan.textContent = playerB;
    scoreASpan.textContent = scoreA;
    scoreBSpan.textContent = scoreB;

    setupDiv.style.display = "none";
    playerInfoDiv.style.display = "block";

    currentPlayer = "A";
    status.textContent = `${playerA}'s turn`;

    createBoard(rows, cols);
    gameActive = true;
});

// Create Board
function createBoard(r, c){
    board = Array(r).fill().map(()=>Array(c).fill(""));
    const table = document.createElement("table");
    for(let i=0;i<r;i++){
        const tr = document.createElement("tr");
        for(let j=0;j<c;j++){
            const td = document.createElement("td");
            td.dataset.row = i;
            td.dataset.col = j;
            td.addEventListener("click", cellClick);
            tr.appendChild(td);
        }
        table.appendChild(tr);
    }
    gameContainer.innerHTML = "";
    gameContainer.appendChild(table);
}

// Handle cell click
function cellClick(e){
    if(!gameActive) return;
    const td = e.target;
    const r = parseInt(td.dataset.row);
    const c = parseInt(td.dataset.col);
    if(board[r][c] !== "") return;
    if(vsComputer && currentPlayer==="B") return;

    const buttonsDiv = document.createElement("div");
    buttonsDiv.className = "letter-buttons";

    const btnS = document.createElement("button");
    btnS.textContent = "S";
    btnS.addEventListener("click", ()=> placeLetter(td,r,c,"S", buttonsDiv));

    const btnO = document.createElement("button");
    btnO.textContent = "O";
    btnO.addEventListener("click", ()=> placeLetter(td,r,c,"O", buttonsDiv));

    buttonsDiv.appendChild(btnS);
    buttonsDiv.appendChild(btnO);
    td.appendChild(buttonsDiv);
}

// Place letter
function placeLetter(td, r, c, letter, buttonsDiv){
    td.textContent = letter;
    td.style.color = currentPlayer==="A" ? "blue" : "green";
    board[r][c] = letter;
    buttonsDiv.remove();

    const points = checkSOS(r,c,letter);
    if(currentPlayer==="A"){
        scoreA += points;
        scoreASpan.textContent = scoreA;
    } else {
        scoreB += points;
        scoreBSpan.textContent = scoreB;
    }

    if(isBoardFull()){
        endGame();
        return;
    }

    currentPlayer = currentPlayer==="A"?"B":"A";
    status.textContent = currentPlayer==="A"?`${playerA}'s turn`:`${playerB}'s turn`;

    if(vsComputer && currentPlayer==="B"){
        setTimeout(computerMove, 400);
    }
}

// Highlight SOS sequences and return number of points
function checkSOS(r,c,letter){
    let sequences = [];
    const directions = [
        [-1,0],[1,0],[0,-1],[0,1],
        [-1,-1],[1,1],[-1,1],[1,-1]
    ];

    if(letter==="O"){
        directions.forEach(([dr,dc])=>{
            const r1 = r-dr;
            const c1 = c-dc;
            const r2 = r+dr;
            const c2 = c+dc;
            if(isValid(r1,c1) && isValid(r2,c2)){
                if(board[r1][c1]==="S" && board[r2][c2]==="S") sequences.push([[r1,c1],[r,c],[r2,c2]]);
            }
        });
    } else if(letter==="S"){
        directions.forEach(([dr,dc])=>{
            const r1 = r+dr;
            const c1 = c+dc;
            const r2 = r+2*dr;
            const c2 = c+2*dc;
            if(isValid(r1,c1) && isValid(r2,c2)){
                if(board[r1][c1]==="O" && board[r2][c2]==="S") sequences.push([[r,c],[r1,c1],[r2,c2]]);
            }
        });
    }

    sequences.forEach(seq => highlightSequence(seq, currentPlayer));
    return sequences.length;
}

// Highlight a completed SOS
function highlightSequence(sequence, player){
    sequence.forEach(([r,c])=>{
        const td = document.querySelector(`td[data-row='${r}'][data-col='${c}']`);
        td.classList.add("highlight");
        td.style.color = player==="A" ? "blue" : "green";
    });
}

function isValid(r,c){ return r>=0 && r<rows && c>=0 && c<cols; }
function isBoardFull(){ return board.every(row=>row.every(cell=>cell!=="")); }
function endGame(){
    gameActive = false;
    if(scoreA>scoreB) status.textContent = `${playerA} wins!`;
    else if(scoreB>scoreA) status.textContent = `${playerB} wins!`;
    else status.textContent = "Draw!";
}

// Reset board
resetBtn.addEventListener("click",()=>{
    createBoard(rows,cols);
    board = Array(rows).fill().map(()=>Array(cols).fill(""));
    currentPlayer = "A";
    status.textContent = `${playerA}'s turn`;
});

// New game
newGameBtn.addEventListener("click",()=>{
    setupDiv.style.display = "block";
    playerInfoDiv.style.display = "none";
    gameContainer.innerHTML = "";
    playerAInput.value="";
    playerBInput.value="";
    rowsInput.value="";
    colsInput.value="";
    scoreA = 0; scoreB = 0;
    scoreASpan.textContent = scoreA;
    scoreBSpan.textContent = scoreB;
    gameActive = false;

    playerAInput.style.color = "black";
    playerBInput.style.color = "black";
});

// Simple computer move
function computerMove(){
    if(!gameActive) return;
    const emptyCells = [];
    for(let i=0;i<rows;i++){
        for(let j=0;j<cols;j++){
            if(board[i][j]==="") emptyCells.push([i,j]);
        }
    }
    if(emptyCells.length===0) return;

    const [r,c] = emptyCells[Math.floor(Math.random()*emptyCells.length)];
    const letter = Math.random()<0.5?"S":"O";

    const td = document.querySelector(`td[data-row='${r}'][data-col='${c}']`);
    td.textContent = letter;
    td.style.color = "green";
    board[r][c] = letter;

    const points = checkSOS(r,c,letter);
    scoreB += points;
    scoreBSpan.textContent = scoreB;

    if(isBoardFull()){ endGame(); return; }

    currentPlayer = "A";
    status.textContent = `${playerA}'s turn`;
}
