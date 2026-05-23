// Estado global da aplicacao
const state = {
    carDistance: 150, // km por semana
    fuelType: 'gasoline', // gasoline, ethanol, diesel, electric
    transitDistance: 50, // km por semana
    flightHours: 5, // horas por ano
    
    electricity: 180, // kWh por mes
    solarEnabled: false,
    gasCylinders: 0.5, // botijoes de 13kg por mes
    
    dietType: 'meat-heavy', // meat-heavy, meat-medium, vegetarian, vegan
    localFoodOnly: false,
    
    recyclePlastic: true,
    recyclePaper: true,
    recycleGlass: false,
    recycleMetal: false,
    wasteVolume: 2 // 1 = Baixo, 2 = Medio, 3 = Alto
};

// Fatores de emissao (em kg de CO2 equivalente)
const factors = {
    car: {
        gasoline: 0.18, // kg CO2 por km
        ethanol: 0.06,  // kg CO2 por km
        diesel: 0.19,   // kg CO2 por km
        electric: 0.02  // kg CO2 por km (baseado na matriz eletrica brasileira)
    },
    transit: 0.05, // kg CO2 por km de transporte publico
    flight: 90,    // kg CO2 por hora de voo
    
    electricityGrid: 0.13, // kg CO2 por kWh (media Brasil)
    electricitySolar: 0.01, // pegada amortizada de instalacao solar
    gasCylinder: 38, // kg CO2 por botijao de 13kg GLP
    
    diet: {
        'meat-heavy': 2500, // kg CO2 por ano
        'meat-medium': 1700, // kg CO2 por ano
        'vegetarian': 1100, // kg CO2 por ano
        'vegan': 700        // kg CO2 por ano
    },
    
    wasteBase: {
        1: 250, // Baixo volume: kg CO2 por ano
        2: 450, // Medio volume: kg CO2 por ano
        3: 750  // Alto volume: kg CO2 por ano
    },
    
    recycleOffsets: {
        plastic: -45,
        paper: -35,
        glass: -25,
        metal: -40
    }
};

// Ordem dos passos do questionario
const steps = ['transport', 'energy', 'food', 'waste'];
let currentStepIndex = 0;

// Elementos do DOM
const tabs = document.querySelectorAll('.step-tab');
const panes = document.querySelectorAll('.step-pane');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');

// Inicializacao dos escutadores de evento e calculos
document.addEventListener('DOMContentLoaded', () => {
    initTabs();
    initSliders();
    initButtonSelectors();
    initCheckboxes();
    initStepNavigation();
    
    // Calculo inicial
    calculateFootprint();
});

// Controle das Abas/Tabs
function initTabs() {
    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => {
            goToStep(index);
        });
    });
}

function goToStep(index) {
    if (index < 0 || index >= steps.length) return;
    
    currentStepIndex = index;
    
    // Atualiza classes das abas
    tabs.forEach((tab, idx) => {
        if (idx === index) {
            tab.classList.add('active');
        } else {
            tab.classList.remove('active');
        }
    });
    
    // Atualiza panes
    panes.forEach((pane, idx) => {
        if (idx === index) {
            pane.classList.add('active');
        } else {
            pane.classList.remove('active');
        }
    });
    
    // Atualiza botoes
    btnPrev.disabled = index === 0;
    if (index === steps.length - 1) {
        btnNext.textContent = 'Ver Resultados';
    } else {
        btnNext.textContent = 'Proximo';
    }
}

function initStepNavigation() {
    btnPrev.addEventListener('click', () => {
        if (currentStepIndex > 0) {
            goToStep(currentStepIndex - 1);
        }
    });
    
    btnNext.addEventListener('click', () => {
        if (currentStepIndex < steps.length - 1) {
            goToStep(currentStepIndex + 1);
        } else {
            // Rola suavemente para o painel de resultados em telas menores
            document.getElementById('results-panel').scrollIntoView({ behavior: 'smooth' });
        }
    });
}

// Inicializacao dos Sliders
function initSliders() {
    // Distancia de carro
    const sliderCar = document.getElementById('input-car-dist');
    const valCar = document.getElementById('val-car-dist');
    const carTypeGroup = document.getElementById('car-type-group');
    
    sliderCar.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        state.carDistance = val;
        valCar.textContent = `${val} km`;
        
        // Esconde ou mostra selecao de tipo de combustivel se quilometragem for zero
        if (val === 0) {
            carTypeGroup.style.opacity = '0.4';
            carTypeGroup.style.pointerEvents = 'none';
        } else {
            carTypeGroup.style.opacity = '1';
            carTypeGroup.style.pointerEvents = 'auto';
        }
        
        calculateFootprint();
    });
    
    // Transporte publico
    const sliderTransit = document.getElementById('input-transit-dist');
    const valTransit = document.getElementById('val-transit-dist');
    sliderTransit.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        state.transitDistance = val;
        valTransit.textContent = `${val} km`;
        calculateFootprint();
    });
    
    // Horas de voo
    const sliderFlight = document.getElementById('input-flight-hours');
    const valFlight = document.getElementById('val-flight-hours');
    sliderFlight.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        state.flightHours = val;
        valFlight.textContent = `${val} ${val === 1 ? 'hora' : 'horas'}`;
        calculateFootprint();
    });
    
    // Eletricidade
    const sliderElectric = document.getElementById('input-electricity');
    const valElectric = document.getElementById('val-electricity');
    sliderElectric.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        state.electricity = val;
        valElectric.textContent = `${val} kWh`;
        calculateFootprint();
    });
    
    // Gas de cozinha
    const sliderGas = document.getElementById('input-gas');
    const valGas = document.getElementById('val-gas');
    sliderGas.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        state.gasCylinders = val;
        valGas.textContent = `${val} ${val === 1 ? 'botijao' : 'botijoes'}`;
        calculateFootprint();
    });
    
    // Volume de residuo
    const sliderWaste = document.getElementById('input-waste-vol');
    const valWaste = document.getElementById('val-waste-vol');
    sliderWaste.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        state.wasteVolume = val;
        
        let label = 'Medio (1 a 2 sacolas)';
        if (val === 1) label = 'Baixo (menos de 1 sacola)';
        if (val === 3) label = 'Alto (mais de 2 sacolas)';
        
        valWaste.textContent = label;
        calculateFootprint();
    });
}

// Seletores de botao customizados (Transporte e Alimentacao)
function initButtonSelectors() {
    // Tipo de combustivel
    const fuelButtons = document.querySelectorAll('#car-type-group .select-btn');
    fuelButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            fuelButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.fuelType = btn.dataset.value;
            calculateFootprint();
        });
    });
    
    // Tipo de dieta
    const dietButtons = document.querySelectorAll('#pane-food .vertical-btn');
    dietButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            dietButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.dietType = btn.dataset.value;
            calculateFootprint();
        });
    });
}

// Caixa de selecao / Checkboxes
function initCheckboxes() {
    // Energia solar
    const checkSolar = document.getElementById('input-solar');
    checkSolar.addEventListener('change', (e) => {
        state.solarEnabled = e.target.checked;
        calculateFootprint();
    });
    
    // Comida local
    const checkLocal = document.getElementById('input-local-food');
    checkLocal.addEventListener('change', (e) => {
        state.localFoodOnly = e.target.checked;
        calculateFootprint();
    });
    
    // Reciclagem
    const recPlastic = document.getElementById('recycle-plastic');
    recPlastic.addEventListener('change', (e) => {
        state.recyclePlastic = e.target.checked;
        calculateFootprint();
    });
    
    const recPaper = document.getElementById('recycle-paper');
    recPaper.addEventListener('change', (e) => {
        state.recyclePaper = e.target.checked;
        calculateFootprint();
    });
    
    const recGlass = document.getElementById('recycle-glass');
    recGlass.addEventListener('change', (e) => {
        state.recycleGlass = e.target.checked;
        calculateFootprint();
    });
    
    const recMetal = document.getElementById('recycle-metal');
    recMetal.addEventListener('change', (e) => {
        state.recycleMetal = e.target.checked;
        calculateFootprint();
    });
}

// Execucao das contas matemáticas
function calculateFootprint() {
    // 1. Transporte
    const carFactor = factors.car[state.fuelType] || factors.car.gasoline;
    const carAnnually = state.carDistance * 52 * carFactor;
    const transitAnnually = state.transitDistance * 52 * factors.transit;
    const flightsAnnually = state.flightHours * factors.flight;
    const totalTransport = carAnnually + transitAnnually + flightsAnnually;
    
    // 2. Energia
    const electricityFactor = state.solarEnabled ? factors.electricitySolar : factors.electricityGrid;
    const electricityAnnually = state.electricity * 12 * electricityFactor;
    const gasAnnually = state.gasCylinders * 12 * factors.gasCylinder;
    const totalEnergy = electricityAnnually + gasAnnually;
    
    // 3. Alimentacao
    let baseDiet = factors.diet[state.dietType] || factors.diet['meat-heavy'];
    if (state.localFoodOnly) {
        baseDiet = baseDiet * 0.90; // 10% de reducao se consome local
    }
    const totalFood = baseDiet;
    
    // 4. Residuos
    let baseWaste = factors.wasteBase[state.wasteVolume] || factors.wasteBase[2];
    let offset = 0;
    if (state.recyclePlastic) offset += factors.recycleOffsets.plastic;
    if (state.recyclePaper) offset += factors.recycleOffsets.paper;
    if (state.recycleGlass) offset += factors.recycleOffsets.glass;
    if (state.recycleMetal) offset += factors.recycleOffsets.metal;
    
    const totalWaste = Math.max(50, baseWaste + offset); // minimo de 50kg devido ao processamento inevitavel
    
    // Emissoes totais
    const totalKg = totalTransport + totalEnergy + totalFood + totalWaste;
    const totalTons = totalKg / 1000;
    
    // Arvores necessarias (1 arvore madura absorve aprox. 22kg de CO2 por ano)
    const treesNeeded = Math.ceil(totalKg / 22);
    
    // Media brasileira por habitante (2.2 toneladas anuais)
    const brAverage = 2.2;
    const comparisonPct = Math.round((totalTons / brAverage) * 100);
    
    // Atualiza o painel de visualizacao
    updateUI(totalTons, treesNeeded, comparisonPct, {
        transport: totalTransport / 1000,
        energy: totalEnergy / 1000,
        food: totalFood / 1000,
        waste: totalWaste / 1000
    });
}

// Atualizacao dinamica do DOM
function updateUI(totalTons, trees, comparisonPct, breakdown) {
    // Formata o numero principal
    document.getElementById('val-total-emissions').textContent = totalTons.toFixed(1);
    document.getElementById('val-trees-count').textContent = trees.toLocaleString('pt-BR');
    
    // Comparacao com a media
    const comparisonEl = document.getElementById('val-comparison-pct');
    if (comparisonPct > 100) {
        const excess = comparisonPct - 100;
        comparisonEl.textContent = `+${excess}%`;
        comparisonEl.style.color = 'var(--color-waste)';
    } else {
        const saving = 100 - comparisonPct;
        comparisonEl.textContent = `-${saving}%`;
        comparisonEl.style.color = 'var(--color-food)';
    }
    
    // Valores de legenda
    document.getElementById('legend-val-transport').textContent = `${breakdown.transport.toFixed(2)} t`;
    document.getElementById('legend-val-energy').textContent = `${breakdown.energy.toFixed(2)} t`;
    document.getElementById('legend-val-food').textContent = `${breakdown.food.toFixed(2)} t`;
    document.getElementById('legend-val-waste').textContent = `${breakdown.waste.toFixed(2)} t`;
    
    // Desenha o grafico de rosca SVG
    drawDonutChart(breakdown);
    
    // Sugere dicas dinamicas de reducao
    generateTips(breakdown);
}

// Atualiza os arcos do SVG
function drawDonutChart(breakdown) {
    const total = breakdown.transport + breakdown.energy + breakdown.food + breakdown.waste;
    const circumference = 2 * Math.PI * 40; // R = 40 => 251.327
    
    const segments = [
        { el: document.getElementById('chart-transport-segment'), val: breakdown.transport },
        { el: document.getElementById('chart-energy-segment'), val: breakdown.energy },
        { el: document.getElementById('chart-food-segment'), val: breakdown.food },
        { el: document.getElementById('chart-waste-segment'), val: breakdown.waste }
    ];
    
    let currentOffset = 0;
    
    segments.forEach(seg => {
        if (total === 0) {
            seg.el.style.strokeDasharray = `0 ${circumference}`;
            seg.el.style.strokeDashoffset = '0';
            return;
        }
        
        const pct = seg.val / total;
        const strokeLength = pct * circumference;
        
        seg.el.style.strokeDasharray = `${strokeLength} ${circumference}`;
        seg.el.style.strokeDashoffset = -currentOffset;
        
        currentOffset += strokeLength;
    });
}

// Gerador de recomendacoes baseadas no comportamento do usuario
function generateTips(breakdown) {
    const container = document.getElementById('tips-list-container');
    container.innerHTML = '';
    
    const tips = [];
    
    // Recomendacoes de Transporte
    if (state.carDistance > 200 && (state.fuelType === 'gasoline' || state.fuelType === 'diesel')) {
        tips.push('Considere abastecer seu carro flex com etanol para reduzir as emissoes do motor em ate 70%.');
    }
    if (state.carDistance > 300) {
        tips.push('Sua quilometragem de carro e alta. Tente agrupar tarefas em uma unica viagem ou organize caronas.');
    }
    if (state.transitDistance < 20 && state.carDistance > 100) {
        tips.push('Substituir o carro pelo transporte publico ou bicicleta em alguns dias da semana diminuira drasticamente seu impacto.');
    }
    if (state.flightHours > 10) {
        tips.push('Viagens aereas geram emissoes massivas. Se possivel, substitua viagens curtas de aviao por trajetos terrestres.');
    }
    
    // Recomendacoes de Energia
    if (state.electricity > 250 && !state.solarEnabled) {
        tips.push('Seu consumo de energia eletrica e elevado. Substitua lampadas comuns por LED e retire aparelhos em stand-by da tomada.');
    }
    if (!state.solarEnabled) {
        tips.push('Avalie contratar planos de geracao distribuida ou cooperativas de energia renovavel para reduzir o impacto da sua conta de luz.');
    }
    if (state.gasCylinders > 1.2) {
        tips.push('Considere alternativas eletricas de alta eficiencia (como panelas de pressao eletricas) para otimizar o uso do gas de cozinha.');
    }
    
    // Recomendacoes de Alimentacao
    if (state.dietType === 'meat-heavy') {
        tips.push('A pecuaria e uma das principais fontes de metano. Adote a Segunda Sem Carne para reduzir sua pegada alimentar instantaneamente.');
    }
    if (!state.localFoodOnly) {
        tips.push('Procure comprar alimentos produzidos em sua regiao para evitar o frete de longa distancia (milhas alimentares).');
    }
    
    // Recomendacoes de Residuos
    const materialsSelected = [state.recyclePlastic, state.recyclePaper, state.recycleGlass, state.recycleMetal].filter(Boolean).length;
    if (materialsSelected < 2) {
        tips.push('Inicie a separacao do lixo seco (plastico, papel, metal, vidro) do lixo organico. Isso evita que materiais reciclaveis liberem metano em aterros.');
    }
    if (state.wasteVolume === 3) {
        tips.push('Procure praticas de consumo consciente e compostagem caseira para reduzir o volume total de lixo encaminhado aos aterros municipais.');
    }
    
    // Sempre garante exibir pelo menos 3 dicas mais relevantes
    // Ordena as dicas priorizando as categorias que geram mais emissao
    const sortedCategories = Object.entries(breakdown).sort((a, b) => b[1] - a[1]);
    
    // Filtro final para limitar em ate 4 dicas prioritarias
    const finalTips = tips.slice(0, 4);
    
    if (finalTips.length === 0) {
        finalTips.push('Parabens! Suas emissoes ja estao muito baixas. Continue espalhando a conscientizacao socioambiental.');
    }
    
    finalTips.forEach(tip => {
        const li = document.createElement('li');
        li.textContent = tip;
        container.appendChild(li);
    });
}
