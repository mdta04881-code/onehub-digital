
"use strict";

const KEY = "instatask_marketplace_v1";

const demoTasks = [
  {id:1,type:"Follow",username:"creative.world",reward:0.05,description:"Follow this Instagram creator.",url:"https://www.instagram.com/",status:"available"},
  {id:2,type:"Like",username:"digital.creator",reward:0.03,description:"Like the specified Instagram post.",url:"https://www.instagram.com/",status:"available"},
  {id:3,type:"Follow",username:"travel.diary",reward:0.08,description:"Follow this travel community.",url:"https://www.instagram.com/",status:"available"},
  {id:4,type:"Like",username:"photo.studio",reward:0.04,description:"Like the specified photo.",url:"https://www.instagram.com/",status:"available"},
  {id:5,type:"Follow",username:"fashion.daily",reward:0.06,description:"Follow this fashion creator.",url:"https://www.instagram.com/",status:"available"},
  {id:6,type:"Like",username:"tech.zone",reward:0.03,description:"Like the specified tech post.",url:"https://www.instagram.com/",status:"available"}
];

let state;

try {
  state = JSON.parse(localStorage.getItem(KEY));
} catch {
  state = null;
}

if (!state || !Array.isArray(state.tasks) || !Array.isArray(state.applications)) {
  state = {
    tasks: demoTasks,
    applications: [],
    earnings: 0,
    transactions: [],
    campaigns: []
  };
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
}

function money(value) {
  return "$" + Number(value || 0).toFixed(2);
}

function notify(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

function safeText(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#039;"
  })[char]);
}

function renderStats() {
  const completed = state.applications.filter(
    item => item.status === "completed"
  ).length;

  document.getElementById("totalTasks").textContent =
    state.tasks.length;

  document.getElementById("myApplications").textContent =
    state.applications.length;

  document.getElementById("completedTasks").textContent =
    completed;

  document.getElementById("totalEarnings").textContent =
    money(state.earnings);

  document.getElementById("walletBalance").textContent =
    money(state.earnings);
}

function taskCard(task) {
  const buttonText =
    state.applications.some(item => item.taskId === task.id)
      ? "Selected"
      : "View Task";

  return `
    <article class="task-card">
      <div class="task-top">
        <span class="task-type">Instagram ${safeText(task.type)}</span>
        <span class="reward">${money(task.reward)}</span>
      </div>

      <h4>@${safeText(task.username)}</h4>
      <p>${safeText(task.description)}</p>

      <div class="task-footer">
        <small>Manual task · Demo</small>
        <button data-apply="${task.id}">${buttonText}</button>
      </div>
    </article>
  `;
}

function renderMarketplace() {
  const search = (
    document.getElementById("taskSearch")?.value || ""
  ).toLowerCase();

  const filter =
    document.getElementById("taskFilter")?.value || "all";

  const filtered = state.tasks.filter(task => {
    const matchesSearch =
      task.username.toLowerCase().includes(search) ||
      task.description.toLowerCase().includes(search);

    const matchesFilter =
      filter === "all" || task.type === filter;

    return matchesSearch && matchesFilter;
  });

  document.getElementById("marketTasks").innerHTML =
    filtered.length
      ? filtered.map(taskCard).join("")
      : '<div class="empty-state">No matching tasks found.</div>';
}

function renderFeatured() {
  document.getElementById("featuredTasks").innerHTML =
    state.tasks.slice(0,4).map(taskCard).join("");
}

function renderMyTasks() {
  const container = document.getElementById("myTaskList");

  if (!state.applications.length) {
    container.innerHTML =
      '<div class="empty-state">You have not selected any tasks yet.</div>';
    return;
  }

  container.innerHTML = state.applications.map(application => {
    const task = state.tasks.find(
      item => item.id === application.taskId
    );

    if (!task) return "";

    const completeButton =
      application.status === "completed"
        ? '<span class="task-type">Completed</span>'
        : `<button data-complete="${task.id}">Submit Completion</button>`;

    return `
      <article class="task-card">
        <div class="task-top">
          <span class="task-type">Instagram ${safeText(task.type)}</span>
          <span class="reward">${money(task.reward)}</span>
        </div>
        <h4>@${safeText(task.username)}</h4>
        <p>${safeText(task.description)}</p>
        <div class="task-footer">
          <a href="${safeText(task.url)}" target="_blank"
             rel="noopener noreferrer">Open Instagram ↗</a>
          ${completeButton}
        </div>
      </article>
    `;
  }).join("");
}

function renderTransactions() {
  const container = document.getElementById("transactions");

  if (!state.transactions.length) {
    container.textContent = "No transactions yet.";
    return;
  }

  container.innerHTML = state.transactions.map(transaction => `
    <div class="task-card">
      <div class="task-top">
        <strong>${safeText(transaction.description)}</strong>
        <span class="reward">${money(transaction.amount)}</span>
      </div>
      <p>${safeText(transaction.date)}</p>
    </div>
  `).join("");
}

function renderAll() {
  renderStats();
  renderFeatured();
  renderMarketplace();
  renderMyTasks();
  renderTransactions();
}

function navigate(page) {
  document.querySelectorAll(".page").forEach(section => {
    section.classList.toggle("active", section.id === page);
  });

  document.querySelectorAll(".nav-item").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === page
    );
  });

  const titles = {
    overview:"Dashboard Overview",
    marketplace:"Task Marketplace",
    mytasks:"My Tasks",
    wallet:"My Wallet",
    advertise:"Advertiser Center",
    profile:"My Profile",
    settings:"Settings"
  };

  document.getElementById("pageTitle").textContent =
    titles[page] || "Dashboard";

  document.getElementById("breadcrumb").textContent =
    titles[page] || "Dashboard";

  document.getElementById("sidebar").classList.remove("open");
}

document.addEventListener("click", event => {
  const nav = event.target.closest("[data-page]");
  const go = event.target.closest("[data-go]");
  const apply = event.target.closest("[data-apply]");
  const complete = event.target.closest("[data-complete]");

  if (nav) navigate(nav.dataset.page);
  if (go) navigate(go.dataset.go);

  if (apply) {
    const taskId = Number(apply.dataset.apply);

    if (state.applications.some(item => item.taskId === taskId)) {
      notify("You already selected this task.");
      return;
    }

    const task = state.tasks.find(item => item.id === taskId);

    if (!task) return;

    state.applications.push({
      taskId,
      status:"pending",
      selectedAt:new Date().toISOString()
    });

    save();
    renderAll();
    notify("Task added to your task list.");
  }

  if (complete) {
    const taskId = Number(complete.dataset.complete);
    const application = state.applications.find(
      item => item.taskId === taskId
    );

    if (!application || application.status === "completed") return;

    const confirmed = confirm(
      "Did you manually complete this task? This is a demo action."
    );

    if (!confirmed) return;

    application.status = "completed";

    save();
    renderAll();

    notify("Demo completion recorded. No real payment was made.");
  }
});

document.getElementById("taskSearch").addEventListener(
  "input", renderMarketplace
);

document.getElementById("taskFilter").addEventListener(
  "change", renderMarketplace
);

document.getElementById("advertForm").addEventListener(
  "submit", event => {
    event.preventDefault();

    const name =
      document.getElementById("campaignName").value.trim();

    const type =
      document.getElementById("campaignType").value;

    const url =
      document.getElementById("campaignUrl").value.trim();

    const reward =
      Number(document.getElementById("campaignReward").value);

    let parsed;

    try {
      parsed = new URL(url);
    } catch {
      notify("Enter a valid Instagram URL.");
      return;
    }

    if (
      parsed.protocol !== "https:" ||
      !["instagram.com","www.instagram.com"].includes(parsed.hostname)
    ) {
      notify("Only valid Instagram URLs are allowed.");
      return;
    }

    if (!name || !Number.isFinite(reward) ||
        reward < 0.01 || reward > 10) {
      notify("Check your campaign details.");
      return;
    }

    state.campaigns.push({
      id:Date.now(),
      name,
      type,
      url,
      reward,
      createdAt:new Date().toISOString()
    });

    save();
    event.target.reset();
    notify("Demo campaign saved in this browser.");
  }
);

document.getElementById("clearData").addEventListener(
  "click", () => {
    if (!confirm("Reset all local demo data?")) return;

    localStorage.removeItem(KEY);

    state = {
      tasks:demoTasks,
      applications:[],
      earnings:0,
      transactions:[],
      campaigns:[]
    };

    save();
    renderAll();
    notify("Demo data has been reset.");
  }
);

document.getElementById("menuToggle").addEventListener(
  "click", () => {
    document.getElementById("sidebar").classList.toggle("open");
  }
);

renderAll();
