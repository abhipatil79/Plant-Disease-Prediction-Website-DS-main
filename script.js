let selectedPlants = [];

function addPlant() {
    const plantInput = document.getElementById("plant-input");
    const name = plantInput.value.trim();
    if (name && !selectedPlants.includes(name)) {
        selectedPlants.push(name);
        updateSelectedPlants();
    }
    plantInput.value = '';
}

function updateSelectedPlants() {
    const container = document.getElementById("selected-plants");
    container.innerHTML = '';
    selectedPlants.forEach((p, index) => {
        const span = document.createElement("span");
        span.textContent = p + " ";
        span.style.marginRight = "5px";

        const removeBtn = document.createElement("button");
        removeBtn.textContent = "✖";
        removeBtn.style.marginLeft = "4px";
        removeBtn.style.color = "red";
        removeBtn.style.border = "none";
        removeBtn.style.background = "transparent";
        removeBtn.style.cursor = "pointer";

        removeBtn.onclick = () => {
            selectedPlants.splice(index, 1);
            updateSelectedPlants();
        };

        span.appendChild(removeBtn);
        container.appendChild(span);
    });
}

function submitCase() {
    if (selectedPlants.length === 0) return;

    const support = document.getElementById("support-slider").value;
    const confidence = document.getElementById("confidence-slider").value;

    fetch('/add_case', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            plants: selectedPlants,
            support: parseFloat(support),
            confidence: parseFloat(confidence)
        })
    }).then(res => res.json())
      .then(() => {
        selectedPlants = [];
        updateSelectedPlants();
        fetchStats();
    });
}

function analyze() {
    const support = document.getElementById("support-slider").value;
    const confidence = document.getElementById("confidence-slider").value;

    fetch('/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            support: parseFloat(support),
            confidence: parseFloat(confidence)
        })
    })
    .then(res => res.json())
    .then(data => {
        const container = document.getElementById("graph-placeholder");
        container.innerHTML = '';
        data.forEach(rule => {
            const line = document.createElement("div");
            line.innerHTML = `✅ <b>${rule.source}</b> ➡️ <b>${rule.target}</b> (conf: ${rule.confidence})`;
            container.appendChild(line);
        });

        drawNetwork(data);
        fetchStats();
    });
}

function drawNetwork(rules) {
    const nodes = [];
    const edges = [];
    const addedNodes = new Set();

    rules.forEach(rule => {
        if (!addedNodes.has(rule.source)) {
            nodes.push({ id: rule.source, label: rule.source });
            addedNodes.add(rule.source);
        }
        if (!addedNodes.has(rule.target)) {
            nodes.push({ id: rule.target, label: rule.target });
            addedNodes.add(rule.target);
        }
        edges.push({
            from: rule.source,
            to: rule.target,
            label: rule.confidence.toFixed(2),
            arrows: "to"
        });
    });

    const container = document.getElementById('network-graph');
    const data = {
        nodes: new vis.DataSet(nodes),
        edges: new vis.DataSet(edges)
    };
    const options = {
        edges: { smooth: true, arrows: { to: true } },
        physics: false
    };

    new vis.Network(container, data, options);
}

function fetchStats() {
    fetch('/get_data')
        .then(res => res.json())
        .then(data => {
            document.querySelector("#total-cases span").textContent = data.total_cases;
            document.querySelector("#unique-plants span").textContent = data.unique_plants;
            document.querySelector("#rules-found span").textContent = data.rules_found;

            const tbody = document.getElementById("case-history");
            tbody.innerHTML = '';
            data.case_history.forEach((caseData, index) => {
                const row = `<tr><td>${index + 1}</td><td>${caseData.join(", ")}</td></tr>`;
                tbody.innerHTML += row;
            });
        });
}

// 🔁 Live slider updates
document.getElementById("support-slider").addEventListener("input", function () {
    document.getElementById("support-value").textContent = this.value;
});
document.getElementById("confidence-slider").addEventListener("input", function () {
    document.getElementById("confidence-value").textContent = this.value;
});

function drawNetwork(rules) {
    const nodes = [];
    const edges = [];
    const addedNodes = new Set();

    rules.forEach(rule => {
        if (!addedNodes.has(rule.source)) {
            nodes.push({ id: rule.source, label: rule.source });
            addedNodes.add(rule.source);
        }
        if (!addedNodes.has(rule.target)) {
            nodes.push({ id: rule.target, label: rule.target });
            addedNodes.add(rule.target);
        }
        edges.push({
            from: rule.source,
            to: rule.target,
            label: rule.confidence.toFixed(2),
            arrows: "to"
        });
    });

    const container = document.getElementById('network-graph');
    const data = {
        nodes: new vis.DataSet(nodes),
        edges: new vis.DataSet(edges)
    };
    const options = {
        edges: { smooth: true, arrows: { to: true } },
        physics: false
    };

    new vis.Network(container, data, options);
}





function analyze() {
    const dummyRules = [
        { source: 'Rice', target: 'Spots', confidence: 0.78 },
        { source: 'Spots', target: 'Wheat', confidence: 0.81 },
        { source: 'Maize', target: 'Rice', confidence: 1.0 },
        { source: 'Wheat', target: 'Blight', confidence: 0.72 },
        { source: 'Potato', target: 'Leaf Curl', confidence: 0.89 }
    ];

    const container = document.getElementById("graph-placeholder");
    container.innerHTML = '';
    dummyRules.forEach(rule => {
        const line = document.createElement("div");
        line.innerHTML = `✅ <b>${rule.source}</b> ➡️ <b>${rule.target}</b> (conf: ${rule.confidence})`;
        container.appendChild(line);
    });

    drawNetwork(dummyRules);
    fetchStats();
}


// Initialize stats on page load
fetchStats();



