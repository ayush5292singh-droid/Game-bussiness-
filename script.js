/* =========================================================
   BUSINESS LIFE // EMPIRE
   2D BUSINESS LIFE SIMULATOR
========================================================= */


/* =========================================================
   BUSINESS DATABASE
========================================================= */

const BUSINESS = {

    shop:{
        name:"Corner Shop",
        icon:"🏪",
        price:100000,
        income:6500,
        expense:2200,
        employees:1,
        desc:"A small neighbourhood shop."
    },

    restaurant:{
        name:"Urban Restaurant",
        icon:"🍽️",
        price:250000,
        income:15000,
        expense:6500,
        employees:3,
        desc:"Food business with strong demand."
    },

    tech:{
        name:"Tech Startup",
        icon:"💻",
        price:500000,
        income:30000,
        expense:14000,
        employees:5,
        desc:"Fast-growing technology company."
    },

    factory:{
        name:"Manufacturing Plant",
        icon:"🏭",
        price:750000,
        income:50000,
        expense:24000,
        employees:10,
        desc:"Industrial production facility."
    },

    hotel:{
        name:"City Hotel",
        icon:"🏨",
        price:1200000,
        income:80000,
        expense:38000,
        employees:15,
        desc:"Large hospitality business."
    },

    logistics:{
        name:"Logistics Company",
        icon:"🚚",
        price:900000,
        income:70000,
        expense:33000,
        employees:12,
        desc:"Delivery and transportation network."
    }

};


/* =========================================================
   MARKET
========================================================= */

const STOCKS = {

    TECH:{
        price:500,
        owned:0
    },

    AUTO:{
        price:700,
        owned:0
    },

    ENERGY:{
        price:450,
        owned:0
    },

    FOOD:{
        price:300,
        owned:0
    }

};


/* =========================================================
   GAME STATE
========================================================= */

let game = {

    playerName:"",
    companyName:"",
    career:"shop",

    day:1,
    month:1,
    year:1,

    cash:500000,

    reputation:50,
    health:100,
    happiness:80,

    level:1,
    xp:0,

    debt:0,
    interest:8,

    businesses:{},

    employees:[],

    stocks:{

        TECH:{
            price:500,
            owned:0
        },

        AUTO:{
            price:700,
            owned:0
        },

        ENERGY:{
            price:450,
            owned:0
        },

        FOOD:{
            price:300,
            owned:0
        }

    },

    event:{
        title:"CITY NEWS",
        text:"The city economy is calm today."
    },

    achievements:[],

    loanHistory:[],

    autoSave:true,

    animations:true

};


/* =========================================================
   HELPERS
========================================================= */

function money(value){

    return "₹"+
        Math.floor(value)
        .toLocaleString("en-IN");

}


function random(min,max){

    return Math.floor(
        Math.random()*
        (max-min+1)
    )+min;

}


function clamp(value,min,max){

    return Math.max(
        min,
        Math.min(max,value)
    );

}


/* =========================================================
   START SCREEN
========================================================= */

let selectedCareer="shop";


document
.querySelectorAll(".career")
.forEach(button=>{

    button.addEventListener(
        "click",
        ()=>{

            document
            .querySelectorAll(".career")
            .forEach(
                b=>
                b.classList.remove("active")
            );

            button.classList.add("active");

            selectedCareer=
                button.dataset.career;

        }
    );

});


document
.getElementById("beginGame")
.addEventListener(
    "click",
    newGame
);


function newGame(){

    const name=
        document
        .getElementById("playerName")
        .value
        .trim();

    const company=
        document
        .getElementById("companyName")
        .value
        .trim();


    if(!name){

        alert("Enter your name first.");

        return;

    }


    if(!company){

        alert("Enter your company name.");

        return;

    }


    game.playerName=name;

    game.companyName=company;

    game.career=selectedCareer;


    /* Starting money changes by career */

    if(selectedCareer==="shop")
        game.cash=500000;

    if(selectedCareer==="tech")
        game.cash=700000;

    if(selectedCareer==="factory")
        game.cash=900000;

    if(selectedCareer==="restaurant")
        game.cash=600000;


    saveGame();

    launchGame();

}


/* =========================================================
   CONTINUE
========================================================= */

const saved=
    localStorage.getItem(
        "BUSINESS_LIFE_EMPIRE"
    );


if(saved){

    document
    .getElementById("continueGame")
    .classList.remove("hidden");

}


document
.getElementById("continueGame")
.addEventListener(
    "click",
    ()=>{

        loadGame();

        launchGame();

    }
);


/* =========================================================
   LAUNCH
========================================================= */

function launchGame(){

    document
    .getElementById("startScreen")
    .classList.add("hidden");

    document
    .getElementById("game")
    .classList.remove("hidden");


    document
    .getElementById("profileName")
    .textContent=
        game.playerName;


    document
    .getElementById("profileCompany")
    .textContent=
        game.companyName;


    document
    .getElementById("worldCompany")
    .textContent=
        game.companyName;


    document
    .querySelector(".playerName")
    .textContent=
        game.playerName;


    render();

    showMessage(
        "WELCOME",
        "Your business life begins today."
    );

}


/* =========================================================
   SAVE / LOAD
========================================================= */

function saveGame(){

    localStorage.setItem(
        "BUSINESS_LIFE_EMPIRE",
        JSON.stringify(game)
    );

}


function loadGame(){

    const data=
        localStorage.getItem(
            "BUSINESS_LIFE_EMPIRE"
        );


    if(!data)
        return;


    try{

        const saved=
            JSON.parse(data);


        game={
            ...game,
            ...saved,

            businesses:{
                ...game.businesses,
                ...(saved.businesses||{})
            },

            stocks:{
                ...game.stocks,
                ...(saved.stocks||{})
            }

        };

    }catch{

        localStorage.removeItem(
            "BUSINESS_LIFE_EMPIRE"
        );

    }

}


/* =========================================================
   DAILY BUSINESS CALCULATIONS
========================================================= */

function getIncome(){

    let total=0;


    Object.keys(
        game.businesses
    ).forEach(key=>{

        const amount=
            game.businesses[key];


        const data=
            BUSINESS[key];


        if(!data)
            return;


        total+=
            data.income*
            amount;

    });


    return Math.floor(total);

}


function getExpenses(){

    let total=0;


    Object.keys(
        game.businesses
    ).forEach(key=>{

        const amount=
            game.businesses[key];


        const data=
            BUSINESS[key];


        if(!data)
            return;


        total+=
            data.expense*
            amount;

    });


    /* Employees */

    total+=
        game.employees.length*
        1000;


    /* Reputation affects operating efficiency */

    if(game.reputation<30){

        total*=1.15;

    }


    return Math.floor(total);

}


function getDailyProfit(){

    return getIncome()-
        getExpenses();

}


function getAssets(){

    let value=0;


    Object.keys(
        game.businesses
    ).forEach(key=>{

        value+=
            game.businesses[key]*
            BUSINESS[key].price;

    });


    return value;

}


function getStockValue(){

    let value=0;


    Object.keys(
        game.stocks
    ).forEach(key=>{

        value+=
            game.stocks[key].price*
            game.stocks[key].owned;

    });


    return value;

}


function getNetWorth(){

    return game.cash+
        getAssets()+
        getStockValue()-
        game.debt;

}


/* =========================================================
   BUY BUSINESS
========================================================= */

function buyBusiness(key){

    const data=
        BUSINESS[key];


    if(game.cash<data.price){

        showMessage(
            "NOT ENOUGH MONEY",
            "You need "+money(data.price)
        );

        return;

    }


    game.cash-=
        data.price;


    if(!game.businesses[key])
        game.businesses[key]=0;


    game.businesses[key]++;


    /* Business reputation */

    game.reputation=
        clamp(
            game.reputation+2,
            0,
            100
        );


    gainXP(100);


    showMessage(
        "BUSINESS ACQUIRED",
        data.name+
        " is now part of your empire."
    );


    checkAchievements();

    render();

}


/* =========================================================
   UPGRADE
========================================================= */

function upgradeBusiness(key){

    const data=
        BUSINESS[key];


    const owned=
        game.businesses[key]||0;


    if(!owned){

        showMessage(
            "NO BUSINESS",
            "Buy the business first."
        );

        return;

    }


    const cost=
        Math.floor(
            data.price*
            .35*
            owned
        );


    if(game.cash<cost){

        showMessage(
            "UPGRADE FAILED",
            "Not enough cash."
        );

        return;

    }


    game.cash-=cost;


    /* Upgrade by increasing income */

    game.businesses[key]+=
        .25;


    game.businesses[key]=
        Math.round(
            game.businesses[key]*100
        )/100;


    gainXP(80);


    showMessage(
        "BUSINESS UPGRADED",
        data.name+
        " is producing more."
    );


    render();

}


/* =========================================================
   SELL BUSINESS
========================================================= */

function sellBusiness(key){

    const amount=
        game.businesses[key]||0;


    if(amount<=0)
        return;


    const value=
        Math.floor(
            BUSINESS[key].price*
            .6
        );


    game.cash+=value;

    game.businesses[key]--;


    game.reputation=
        clamp(
            game.reputation-3,
            0,
            100
        );


    showMessage(
        "BUSINESS SOLD",
        "You received "+
        money(value)
    );


    render();

}


/* =========================================================
   EMPLOYEES
========================================================= */

function hireEmployee(){

    const cost=15000;


    if(game.cash<cost){

        showMessage(
            "HIRING FAILED",
            "You need "+
            money(cost)
        );

        return;

    }


    game.cash-=cost;


    const names=[
        "Alex",
        "Maya",
        "Ryan",
        "Aria",
        "Kabir",
        "Noah",
        "Zara",
        "Leo",
        "Aarav",
        "Emma"
    ];


    const employee={

        name:
            names[
                random(
                    0,
                    names.length-1
                )
            ],

        skill:random(50,95),

        salary:random(1000,2500)

    };


    game.employees.push(
        employee
    );


    gainXP(50);


    showMessage(
        "NEW EMPLOYEE",
        employee.name+
        " joined your company."
    );


    render();

}


/* =========================================================
   LOANS
========================================================= */

function takeLoan(amount){

    const maxLoan=
        Math.max(
            2500000,
            getAssets()*.8+
            500000
        );


    if(
        game.debt+
        amount>
        maxLoan
    ){

        showMessage(
            "BANK DECLINED",
            "Your current debt is too high."
        );

        return;

    }


    game.cash+=amount;

    game.debt+=amount;


    game.loanHistory.unshift({

        text:
            "Borrowed "+
            money(amount),

        day:
            game.day

    });


    game.reputation=
        clamp(
            game.reputation-1,
            0,
            100
        );


    showMessage(
        "LOAN APPROVED",
        "You received "+
        money(amount)+
        ". Remember the interest."
    );


    render();

}


/* =========================================================
   REPAY
========================================================= */

function repayLoan(){

    if(game.debt<=0){

        showMessage(
            "NO DEBT",
            "You have no outstanding loan."
        );

        return;

    }


    const payment=
        Math.min(
            50000,
            game.debt
        );


    if(game.cash<payment){

        showMessage(
            "REPAYMENT FAILED",
            "You don't have enough cash."
        );

        return;

    }


    game.cash-=payment;

    game.debt-=payment;


    game.loanHistory.unshift({

        text:
            "Repaid "+
            money(payment),

        day:
            game.day

    });


    game.reputation=
        clamp(
            game.reputation+1,
            0,
            100
        );


    showMessage(
        "PAYMENT COMPLETE",
        "Debt reduced by "+
        money(payment)
    );


    render();

}


/* =========================================================
   MONTHLY INTEREST
========================================================= */

function chargeInterest(){

    if(game.debt<=0)
        return;


    const interest=
        Math.floor(
            game.debt*
            (game.interest/100)
        );


    game.debt+=interest;


    game.loanHistory.unshift({

        text:
            "Monthly interest +"+
            money(interest),

        day:
            game.day

    });


    showMessage(
        "BANK NOTICE",
        "Monthly interest added: "+
        money(interest)
    );

}


/* =========================================================
   MARKET UPDATE
========================================================= */

function updateMarket(){

    Object.keys(
        game.stocks
    ).forEach(key=>{

        const stock=
            game.stocks[key];


        const change=
            (Math.random()*
            .24)-.12;


        stock.price=
            Math.max(
                50,
                Math.floor(
                    stock.price*
                    (1+change)
                )
            );

    });

}


/* =========================================================
   BUY STOCK
========================================================= */

function buyStock(){

    const key=
        document
        .getElementById("stockSelect")
        .value;


    let amount=
        parseInt(
            document
            .getElementById("stockAmount")
            .value
        );


    amount=
        Math.max(
            1,
            amount
        );


    const total=
        game.stocks[key].price*
        amount;


    if(game.cash<total){

        showMessage(
            "TRADE FAILED",
            "Not enough game cash."
        );

        return;

    }


    game.cash-=total;

    game.stocks[key].owned+=
        amount;


    gainXP(
        Math.min(
            100,
            amount*5
        )
    );


    showMessage(
        "SHARES PURCHASED",
        amount+
        " "+
        key+
        " shares added."
    );


    render();

}


/* =========================================================
   SELL STOCK
========================================================= */

function sellStock(){

    const key=
        document
        .getElementById("stockSelect")
        .value;


    let amount=
        parseInt(
            document
            .getElementById("stockAmount")
            .value
        );


    amount=
        Math.max(
            1,
            amount
        );


    if(
        game.stocks[key].owned<
        amount
    ){

        showMessage(
            "SALE FAILED",
            "You don't own enough shares."
        );

        return;

    }


    const total=
        game.stocks[key].price*
        amount;


    game.cash+=total;

    game.stocks[key].owned-=
        amount;


    showMessage(
        "SHARES SOLD",
        "Received "+
        money(total)
    );


    render();

}


/* =========================================================
   RANDOM EVENTS
========================================================= */

const EVENTS=[

    {
        title:"CUSTOMER BOOM",
        text:"People are spending more this week.",
        income:1.25
    },

    {
        title:"ECONOMIC SLOWDOWN",
        text:"Businesses across the city are seeing lower demand.",
        income:.75
    },

    {
        title:"VIRAL AD",
        text:"Your company suddenly gets attention online.",
        income:1.35
    },

    {
        title:"SUPPLY PROBLEM",
        text:"Suppliers increased their prices.",
        income:.85
    },

    {
        title:"BIG CONTRACT",
        text:"A major fictional company wants to work with you.",
        income:1.5
    },

    {
        title:"RIVAL COMPANY",
        text:"A competitor opened nearby.",
        income:.9
    },

    {
        title:"LUCKY WEEK",
        text:"Everything seems to be going your way.",
        income:1.2
    }

];


let currentMultiplier=1;


function randomEvent(){

    const event=
        EVENTS[
            random(
                0,
                EVENTS.length-1
            )
        ];


    currentMultiplier=
        event.income;


    game.event.title=
        event.title;


    game.event.text=
        event.text;


    if(event.income>1){

        game.reputation=
            clamp(
                game.reputation+random(1,3),
                0,
                100
            );

    }else{

        game.reputation=
            clamp(
                game.reputation-random(1,3),
                0,
                100
            );

    }

}


/* =========================================================
   END DAY
========================================================= */

function endDay(){

    let income=
        getIncome();


    let expenses=
        getExpenses();


    income=
        Math.floor(
            income*
            currentMultiplier
        );


    let profit=
        income-expenses;


    game.cash+=profit;


    /* Debt pressure */

    if(
        game.debt>0 &&
        profit<0
    ){

        game.reputation=
            clamp(
                game.reputation-2,
                0,
                100
            );

    }


    /* Life */

    game.health=
        clamp(
            game.health-
            random(0,3),
            0,
            100
        );


    game.happiness=
        clamp(
            game.happiness-
            random(0,2),
            0,
            100
        );


    /* Day */

    game.day++;


    currentMultiplier=1;


    if(game.day>30){

        game.day=1;

        game.month++;


        chargeInterest();


        if(game.month>12){

            game.month=1;

            game.year++;

        }

    }


    updateMarket();

    randomEvent();

    gainXP(
        Math.max(
            20,
            Math.floor(
                Math.abs(profit)/1000
            )
        )
    );


    /* Bankruptcy */

    if(
        game.cash<0 &&
        game.debt>500000
    ){

        game.reputation=
            clamp(
                game.reputation-8,
                0,
                100
            );


        showMessage(
            "FINANCIAL CRISIS",
            "Your company is struggling."
        );

    }


    checkAchievements();

    if(game.autoSave)
        saveGame();


    render();


    showMessage(
        profit>=0
        ?"DAY COMPLETE"
        :"BAD DAY",
        (
            profit>=0
            ?"Profit: "
            :"Loss: "
        )+
        money(profit)
    );

}


/* =========================================================
   XP
========================================================= */

function gainXP(amount){

    game.xp+=amount;


    const required=
        game.level*
        500;


    if(game.xp>=required){

        game.xp-=required;

        game.level++;


        showMessage(
            "LEVEL UP!",
            "You reached level "+
            game.level
        );

    }

}


/* =========================================================
   LIFE ACTIONS
========================================================= */

function rest(){

    if(game.cash<500){

        showMessage(
            "NO MONEY",
            "You need ₹500."
        );

        return;

    }


    game.cash-=500;

    game.health=
        clamp(
            game.health+15,
            0,
            100
        );

    game.happiness=
        clamp(
            game.happiness+10,
            0,
            100
        );


    showMessage(
        "REST DAY",
        "You feel refreshed."
    );


    render();

}


function workHard(){

    gainXP(100);


    game.health=
        clamp(
            game.health-8,
            0,
            100
        );


    game.happiness=
        clamp(
            game.happiness-8,
            0,
            100
        );


    showMessage(
        "WORK HARD",
        "You gained experience."
    );


    render();

}


function advertise(){

    const cost=10000;


    if(game.cash<cost){

        showMessage(
            "ADVERTISEMENT FAILED",
            "Not enough money."
        );

        return;

    }


    game.cash-=cost;


    game.reputation=
        clamp(
            game.reputation+8,
            0,
            100
        );


    gainXP(80);


    showMessage(
        "CAMPAIGN LIVE",
        "Your company is getting noticed."
    );


    render();

}


function network(){

    const cost=2000;


    if(game.cash<cost){

        showMessage(
            "NETWORKING FAILED",
            "Not enough money."
        );

        return;

    }


    game.cash-=cost;


    game.reputation=
        clamp(
            game.reputation+4,
            0,
            100
        );


    gainXP(40);


    showMessage(
        "NEW CONNECTIONS",
        "Your reputation increased."
    );


    render();

}


/* =========================================================
   ACHIEVEMENTS
========================================================= */

function checkAchievements(){

    const checks=[

        [
            "FIRST BUSINESS",
            Object.keys(game.businesses)
            .some(
                key=>
                game.businesses[key]>0
            )
        ],

        [
            "FIRST MILLION",
            getNetWorth()>=1000000
        ],

        [
            "DEBT FREE",
            game.debt===0 &&
            game.day>1
        ],

        [
            "TEAM BUILDER",
            game.employees.length>=5
        ],

        [
            "BUSINESS TYCOON",
            Object.keys(game.businesses)
            .filter(
                key=>
                game.businesses[key]>0
            ).length>=4
        ],

        [
            "MARKET PLAYER",
            Object.keys(game.stocks)
            .some(
                key=>
                game.stocks[key].owned>=10
            )
        ],

        [
            "LEVEL 10 CEO",
            game.level>=10
        ],

        [
            "₹1 CRORE EMPIRE",
            getNetWorth()>=10000000
        ]

    ];


    checks.forEach(check=>{

        if(
            check[1] &&
            !game.achievements.includes(
                check[0]
            )
        ){

            game.achievements.push(
                check[0]
            );


            showMessage(
                "ACHIEVEMENT UNLOCKED",
                check[0]
            );

        }

    });

}


/* =========================================================
   RENDER BUSINESSES
========================================================= */

function renderBusinesses(){

    const list=
        document
        .getElementById(
            "businessList"
        );


    list.innerHTML="";


    const owned=
        Object.keys(
            game.businesses
        )
        .filter(
            key=>
            game.businesses[key]>0
        );


    if(!owned.length){

        list.innerHTML=`

            <div class="event">
                <small>NO BUSINESS</small>
                <h3>YOUR EMPIRE IS EMPTY</h3>
                <p>
                Scroll below and purchase your first business.
                </p>
            </div>

        `;

    }


    owned.forEach(key=>{

        const data=
            BUSINESS[key];


        const amount=
            game.businesses[key];


        const income=
            data.income*
            amount;


        const expense=
            data.expense*
            amount;


        const upgrade=
            Math.floor(
                data.price*
                .35*
                amount
            );


        const card=
            document.createElement(
                "div"
            );


        card.className=
            "businessCard";


        card.innerHTML=`

            <div class="businessTop">

                <h3>
                    ${data.icon}
                    ${data.name}
                </h3>

                <span>
                    ×${amount}
                </span>

            </div>

            <p>
                ${data.desc}
            </p>

            <div class="businessStats">

                <div>
                    INCOME
                    <b>${money(income)}</b>
                </div>

                <div>
                    COST
                    <b>${money(expense)}</b>
                </div>

                <div>
                    PROFIT
                    <b>
                    ${money(income-expense)}
                    </b>
                </div>

            </div>

            <div class="businessActions">

                <button
                    onclick="upgradeBusiness('${key}')"
                >
                    UPGRADE ${money(upgrade)}
                </button>

                <button
                    onclick="sellBusiness('${key}')"
                >
                    SELL
                </button>

                <button
                    onclick="hireEmployee()"
                >
                    HIRE
                </button>

            </div>

        `;


        list.appendChild(card);

    });

}


/* =========================================================
   AVAILABLE BUSINESSES
========================================================= */

function renderAvailable(){

    const list=
        document
        .getElementById(
            "availableBusinesses"
        );


    list.innerHTML="";


    Object.keys(
        BUSINESS
    ).forEach(key=>{

        const data=
            BUSINESS[key];


        const button=
            document.createElement(
                "button"
            );


        button.innerHTML=`

            <b>
                ${data.icon}
                ${data.name}
            </b>

            <small>
                BUY ${money(data.price)}
            </small>

        `;


        button.onclick=
            ()=>buyBusiness(key);


        list.appendChild(button);

    });

}


/* =========================================================
   MARKET RENDER
========================================================= */

function renderMarket(){

    const list=
        document
        .getElementById(
            "stocks"
        );


    list.innerHTML="";


    Object.keys(
        game.stocks
    ).forEach(key=>{

        const stock=
            game.stocks[key];


        const change=
            random(
                -9,
                12
            );


        const div=
            document.createElement(
                "div"
            );


        div.className="stock";


        div.innerHTML=`

            <div>

                <strong>
                    ${key}
                </strong>

                <small>
                    FICTIONAL COMPANY
                </small>

            </div>

            <div class="stockPrice">
                ${money(stock.price)}
            </div>

            <div class="${change>=0?"up":"down"}">
                ${change>=0?"▲":"▼"}
                ${Math.abs(change)}%
            </div>

        `;


        list.appendChild(div);

    });


    const portfolio=
        document
        .getElementById(
            "portfolio"
        );


    portfolio.innerHTML="";


    Object.keys(
        game.stocks
    ).forEach(key=>{

        if(
            game.stocks[key].owned<=0
        )
            return;


        const div=
            document.createElement(
                "div"
            );


        div.className="holding";


        div.innerHTML=`

            ${key}
            SHARES:
            <b>
                ${game.stocks[key].owned}
            </b>

            • VALUE:
            <b>
                ${money(
                    game.stocks[key].owned*
                    game.stocks[key].price
                )}
            </b>

        `;


        portfolio.appendChild(div);

    });

}


/* =========================================================
   LOAN RENDER
========================================================= */

function renderLoans(){

    document
    .getElementById("loanDebt")
    .textContent=
        money(game.debt);


    document
    .getElementById("debt")
    .textContent=
        money(game.debt);


    const history=
        document
        .getElementById(
            "loanHistory"
        );


    history.innerHTML="";


    game.loanHistory
    .slice(0,8)
    .forEach(item=>{

        const div=
            document.createElement(
                "div"
            );


        div.className="history";


        div.textContent=
            "DAY "+
            item.day+
            " • "+
            item.text;


        history.appendChild(div);

    });

}


/* =========================================================
   ACHIEVEMENT RENDER
========================================================= */

function renderAchievements(){

    const list=
        document
        .getElementById(
            "achievementList"
        );


    const achievements=[

        "FIRST BUSINESS",
        "FIRST MILLION",
        "DEBT FREE",
        "TEAM BUILDER",
        "BUSINESS TYCOON",
        "MARKET PLAYER",
        "LEVEL 10 CEO",
        "₹1 CRORE EMPIRE"

    ];


    list.innerHTML="";


    achievements.forEach(name=>{

        const div=
            document.createElement(
                "div"
            );


        const done=
            game.achievements
            .includes(name);


        div.className=
            "achievement "+
            (
                done
                ?"done"
                :""
            );


        div.textContent=
            (done?"✓ ":"○ ")+
            name;


        list.appendChild(div);

    });

}


/* =========================================================
   MAIN RENDER
========================================================= */

function render(){

    document
    .getElementById("cash")
    .textContent=
        money(game.cash);


    document
    .getElementById("netWorth")
    .textContent=
        money(getNetWorth());


    document
    .getElementById("dailyIncome")
    .textContent=
        money(getIncome());


    document
    .getElementById("dailyExpense")
    .textContent=
        money(getExpenses());


    document
    .getElementById("employeeCount")
    .textContent=
        game.employees.length;


    document
    .getElementById("health")
    .textContent=
        game.health+"%";


    document
    .getElementById("happiness")
    .textContent=
        game.happiness+"%";


    document
    .getElementById("reputation")
    .textContent=
        game.reputation+"%";


    document
    .getElementById("level")
    .textContent=
        game.level;


    document
    .getElementById("eventTitle")
    .textContent=
        game.event.title;


    document
    .getElementById("eventText")
    .textContent=
        game.event.text;


    document
    .getElementById("date")
    .textContent=
        "DAY "+
        game.day+
        " • "+
        game.month+
        "/"+
        game.year;


    const days=[
        "MONDAY",
        "TUESDAY",
        "WEDNESDAY",
        "THURSDAY",
        "FRIDAY",
        "SATURDAY",
        "SUNDAY"
    ];


    document
    .getElementById("dayName")
    .textContent=
        days[
            (game.day-1)%7
        ];


    document
    .getElementById("loanDebt")
    .textContent=
        money(game.debt);


    document
    .getElementById("interestRate")
    .textContent=
        game.interest+"%";


    document
    .getElementById("healthBar")
    .style.width=
        game.health+"%";


    document
    .getElementById("happyBar")
    .style.width=
        game.happiness+"%";


    renderBusinesses();

    renderAvailable();

    renderLoans();

    renderMarket();

    renderAchievements();

    updateMission();

}


/* =========================================================
   MISSION
========================================================= */

function updateMission(){

    let title=
        "BUILD YOUR FIRST BUSINESS";

    let progress=0;

    let max=1;


    const businessCount=
        Object.keys(
            game.businesses
        )
        .filter(
            key=>
            game.businesses[key]>0
        )
        .length;


    if(businessCount===0){

        title=
            "BUILD YOUR FIRST BUSINESS";

        progress=0;

        max=1;

    }else if(
        game.employees.length<5
    ){

        title=
            "BUILD YOUR TEAM";

        progress=
            game.employees.length;

        max=5;

    }else if(
        game.debt>0
    ){

        title=
            "BECOME DEBT FREE";

        progress=
            0;

        max=1;

    }else if(
        getNetWorth()<1000000
    ){

        title=
            "REACH ₹10 LAKH NET WORTH";

        progress=
            Math.min(
                1000000,
                getNetWorth()
            );

        max=1000000;

    }else{

        title=
            "BUILD A ₹1 CRORE EMPIRE";

        progress=
            Math.min(
                10000000,
                getNetWorth()
            );

        max=10000000;

    }


    document
    .getElementById("missionTitle")
    .textContent=
        title;


    document
    .getElementById("missionProgress")
    .textContent=
        "Progress: "+
        (
            progress>=1000000
            ?money(progress)
            :progress
        )+
        " / "+
        (
            max>=1000000
            ?money(max)
            :max
        );


    document
    .getElementById("missionBar")
    .style.width=
        Math.min(
            100,
            progress/max*100
        )+"%";

}


/* =========================================================
   TABS
========================================================= */

document
.querySelectorAll(".tab")
.forEach(tab=>{

    tab.addEventListener(
        "click",
        ()=>{

            document
            .querySelectorAll(".tab")
            .forEach(
                x=>
                x.classList.remove("active")
            );


            document
            .querySelectorAll(".page")
            .forEach(
                x=>
                x.classList.remove("active")
            );


            tab.classList.add("active");


            document
            .getElementById(
                tab.dataset.tab
            )
            .classList.add("active");

        }
    );

});


/* =========================================================
   WORLD BUTTONS
========================================================= */

document
.querySelectorAll("[data-open]")
.forEach(button=>{

    button.addEventListener(
        "click",
        ()=>{

            const target=
                button.dataset.open;


            const tab=
                document
                .querySelector(
                    `[data-tab="${target}Tab"]`
                );


            if(tab)
                tab.click();

        }
    );

});


/* =========================================================
   BUTTON EVENTS
========================================================= */

document
.getElementById("nextDay")
.onclick=
    endDay;


document
.getElementById("repayLoan")
.onclick=
    repayLoan;


document
.getElementById("rest")
.onclick=
    rest;


document
.getElementById("workHard")
.onclick=
    workHard;


document
.getElementById("advertise")
.onclick=
    advertise;


document
.getElementById("network")
.onclick=
    network;


document
.getElementById("buyStock")
.onclick=
    buyStock;


document
.getElementById("sellStock")
.onclick=
    sellStock;


/* LOANS */

document
.querySelectorAll(".loan")
.forEach(button=>{

    button.addEventListener(
        "click",
        ()=>{
            takeLoan(
                Number(
                    button.dataset.loan
                )
            );
        }
    );

});


/* =========================================================
   MOVEMENT
========================================================= */

let playerX=45;
let playerY=35;


function move(direction){

    if(direction==="left")
        playerX-=2;

    if(direction==="right")
        playerX+=2;

    if(direction==="up")
        playerY-=1;

    if(direction==="down")
        playerY+=1;


    playerX=
        clamp(
            playerX,
            5,
            92
        );


    playerY=
        clamp(
            playerY,
            25,
            45
        );


    const player=
        document
        .getElementById("player");


    player.style.left=
        playerX+"%";


    player.style.bottom=
        playerY+"%";

}


document
.querySelectorAll("[data-move]")
.forEach(button=>{

    button.addEventListener(
        "click",
        ()=>{
            move(
                button.dataset.move
            );
        }
    );

});


document.addEventListener(
    "keydown",
    e=>{

        const keys={

            ArrowLeft:"left",
            ArrowRight:"right",
            ArrowUp:"up",
            ArrowDown:"down",

            a:"left",
            d:"right",
            w:"up",
            s:"down"

        };


        if(keys[e.key])
            move(keys[e.key]);

    }
);


/* =========================================================
   WORLD MESSAGE
========================================================= */

let messageTimer;


function showMessage(
    title,
    text
){

    const box=
        document
        .getElementById(
            "worldMessage"
        );


    box.innerHTML=
        `<b>${title}</b><br>${text}`;


    clearTimeout(
        messageTimer
    );


    messageTimer=
        setTimeout(
            ()=>{
                box.innerHTML=
                    "Your empire is running.";
            },
            4000
        );

}


/* =========================================================
   SETTINGS
========================================================= */

function openSettings(){

    document
    .getElementById("settings")
    .classList.remove("hidden");

}


function closeSettings(){

    document
    .getElementById("settings")
    .classList.add("hidden");

}


document
.getElementById("settingsBtn")
.onclick=
    openSettings;


document
.getElementById("settingsBottom")
.onclick=
    openSettings;


document
.getElementById("closeSettings")
.onclick=
    closeSettings;


/* AUTO SAVE */

document
.getElementById("autoSave")
.onclick=
    function(){

        game.autoSave=
            !game.autoSave;

        this.textContent=
            game.autoSave
            ?"ON"
            :"OFF";

        saveGame();

    };


/* ANIMATIONS */

document
.getElementById("animations")
.onclick=
    function(){

        game.animations=
            !game.animations;

        this.textContent=
            game.animations
            ?"ON"
            :"OFF";


        document
        .querySelectorAll(".car")
        .forEach(
            car=>{
                car.style.animationPlayState=
                    game.animations
                    ?"running"
                    :"paused";
            }
        );

        saveGame();

    };


/* MANUAL SAVE */

document
.getElementById("manualSave")
.onclick=
    ()=>{
        saveGame();

        showMessage(
            "GAME SAVED",
            "Your empire has been saved."
        );
    };


document
.getElementById("saveBtn")
.onclick=
    ()=>{
        saveGame();

        showMessage(
            "SAVED",
            "Progress saved."
        );
    };


/* =========================================================
   RESET
========================================================= */

document
.getElementById("resetBtn")
.onclick=
    ()=>{

        document
        .getElementById("resetModal")
        .classList.remove("hidden");

    };


document
.getElementById("cancelReset")
.onclick=
    ()=>{

        document
        .getElementById("resetModal")
        .classList.add("hidden");

    };


document
.getElementById("confirmReset")
.onclick=
    ()=>{

        localStorage.removeItem(
            "BUSINESS_LIFE_EMPIRE"
        );

        location.reload();

    };


/* =========================================================
   AUTO SAVE
========================================================= */

setInterval(
    ()=>{

        if(
            game.autoSave &&
            !document
            .getElementById("game")
            .classList
            .contains("hidden")
        ){

            saveGame();

        }

    },
    15000
);


/* =========================================================
   STARTUP
========================================================= */

render();
