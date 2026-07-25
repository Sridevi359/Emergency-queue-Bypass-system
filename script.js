/* ===========================================
   Emergency Queue Bypass System
=========================================== */
console.log("script.js loaded");
let patients = [];

const form = document.getElementById("patientForm");
const queue = document.getElementById("queue");
const completedQueue = document.getElementById("completedQueue");

const popup = document.getElementById("popup");
const popupMessage = document.getElementById("popupMessage");
const closePopup = document.getElementById("closePopup");

const alarm = document.getElementById("alarm");

const painSlider = document.getElementById("pain");
const painValue = document.getElementById("painValue");

painSlider.addEventListener("input", () => {

    painValue.innerText = painSlider.value;

});

/* ===========================================
   AI PRIORITY
=========================================== */

function getPriority(patient){

    let score = 0;

    const symptom = patient.symptom.toLowerCase();

    if(symptom.includes("heart")) score+=100;
    if(symptom.includes("attack")) score+=100;
    if(symptom.includes("stroke")) score+=100;
    if(symptom.includes("breathing")) score+=90;
    if(symptom.includes("accident")) score+=100;
    if(symptom.includes("snake")) score+=95;
    if(symptom.includes("poison")) score+=95;
    if(symptom.includes("burn")) score+=90;
    if(symptom.includes("bleeding")) score+=90;
    if(symptom.includes("unconscious")) score+=100;
    if(symptom.includes("electric")) score+=90;

    if(symptom.includes("fracture")) score+=60;
    if(symptom.includes("asthma")) score+=70;
    if(symptom.includes("pregnancy")) score+=70;
    if(symptom.includes("allergy")) score+=60;
    if(symptom.includes("dengue")) score+=65;
    if(symptom.includes("typhoid")) score+=60;

    if(symptom.includes("fever")) score+=35;
    if(symptom.includes("cold")) score+=20;
    if(symptom.includes("cough")) score+=20;
    if(symptom.includes("headache")) score+=30;
    if(symptom.includes("migraine")) score+=40;
    if(symptom.includes("vomiting")) score+=35;
    if(symptom.includes("diarrhea")) score+=35;
    if(symptom.includes("stomach")) score+=30;
    if(symptom.includes("pain")) score+=25;

    if([
        "Heart Attack Symptoms",
        "Chest Pain",
        "Difficulty Breathing",
        "Stroke Symptoms",
        "Unconscious",
        "Heavy Bleeding",
        "Snake Bite",
        "Major Accident",
        "Road Accident",
        "Poisoning",
        "Electric Shock",
        "Severe Burns",
        "Cardiac Arrest"
    ].includes(symptom))
        return "Critical";

    // Urgent
    if([
        "High Fever",
        "Fracture",
        "Asthma Attack",
        "Pregnancy Emergency",
        "Severe Allergy",
        "Dengue Symptoms",
        "Typhoid Symptoms",
        "Severe Vomiting",
        "Kidney Pain",
        "Appendicitis"
    ].includes(symptom))
        return "Urgent";

    // Moderate
    if([
        "Fever",
        "Cold",
        "Cough",
        "Headache",
        "Migraine",
        "Back Pain",
        "Neck Pain",
        "Body Pain",
        "Ear Pain",
        "Eye Infection",
        "Diarrhea",
        "Vomiting",
        "Sore Throat",
        "Stomach Pain",
        "Tooth Pain",
        "Skin Allergy",
        "Joint Pain",
        "Viral Fever",
        "Food Poisoning",
        "Dehydration"
    ].includes(symptom))
        return "Moderate";

    return "Normal";

}

/* ===========================================
   WAITING TIME
=========================================== */

function waiting(priority){

    switch(priority){

        case "Critical":
            return "Immediate";

        case "Urgent":
            return "10 Minutes";

        case "Moderate":
            return "30 Minutes";

        default:
            return "60 Minutes";

    }

}
/* ===========================================
   REGISTER PATIENT
=========================================== */

form.addEventListener("submit", async function(e){
    console.log("Form Submitted");
    e.preventDefault();

    const patient = {

        name: document.getElementById("name").value.trim(),

        age: Number(document.getElementById("age").value),

        gender: document.getElementById("gender").value,

        phone: document.getElementById("phone").value,

        bloodgroup: document.getElementById("bloodGroup").value,

        weight: Number(document.getElementById("weight").value),

        height: Number(document.getElementById("height").value),

        temperature: Number(document.getElementById("temperature").value),

        bp: document.getElementById("bp").value,

        heartRate: Number(document.getElementById("heartRate").value),

        pulseRate: Number(document.getElementById("pulseRate").value),

        spo2: Number(document.getElementById("spo2").value),

        sugar: Number(document.getElementById("sugar").value),

        pregnant: document.getElementById("pregnant").value,

        symptom: document.getElementById("symptom").value,

        description: document.getElementById("description").value,

        pain: Number(document.getElementById("pain").value),

        history: document.getElementById("history").value,

        doctor: document.getElementById("doctor").value,

        status: "Waiting"

    };

    patient.priority = getPriority(patient);

    patient.waiting = waiting(patient.priority);

    const saved = await savePatient(patient);

    if(!saved){

        return;

    }

    await loadPatientsFromDB();

    checkEmergency(patient);

    form.reset();

    painSlider.value = 1;

    painValue.innerText = "1";

});
/* ===========================================
   SORT QUEUE
=========================================== */

function sortQueue(){

    const order = {
        Critical:1,
        Urgent:2,
        Moderate:3,
        Normal:4
    };

    patients.sort((a,b)=>{

        if(order[a.priority] !== order[b.priority]){
            return order[a.priority]-order[b.priority];
        }

        return new Date(a.created_at) - new Date(b.created_at);
    });

    renderQueue();
}
/* ===========================================
   RENDER QUEUE
=========================================== */

function renderQueue() {

    queue.innerHTML = "";

    if (patients.length === 0) {

        queue.innerHTML = `
            <div class="empty">
                <h3>No Patients in Queue</h3>
            </div>
        `;

        return;
    }

    sortQueue();

    patients.forEach((patient, index) => {

        const card = document.createElement("div");

        card.className = `patient-card ${patient.priority.toLowerCase()}`;

        card.innerHTML = `

<h2>${index + 1}. ${patient.name}</h2>

<p><b>Priority :</b>
<span class="${patient.priority.toLowerCase()}">
${patient.priority}
</span>
</p>

<p><b>Status :</b> ${patient.status}</p>

<hr>

<p><b>Age :</b> ${patient.age}</p>

<p><b>Gender :</b> ${patient.gender}</p>

<p><b>Phone :</b> ${patient.phone}</p>

<p><b>Blood Group :</b> ${patient.bloodgroup}</p>

<p><b>Weight :</b> ${patient.weight} kg</p>

<p><b>Height :</b> ${patient.height} cm</p>

<p><b>Temperature :</b> ${patient.temperature} °C</p>

<p><b>Blood Pressure :</b> ${patient.bp}</p>

<p><b>Heart Rate :</b> ${patient.heartRate}</p>

<p><b>Pulse Rate :</b> ${patient.pulseRate}</p>

<p><b>SpO₂ :</b> ${patient.spo2}%</p>

<p><b>Blood Sugar :</b> ${patient.sugar}</p>

<p><b>Pregnant :</b> ${patient.pregnant}</p>

<hr>

<p><b>Symptoms :</b> ${patient.symptom}</p>

<p><b>Description :</b> ${patient.description}</p>

<hr>

<p><b>Medical History :</b> ${patient.history}</p>

<p><b>Doctor :</b> ${patient.doctor}</p>

<p><b>Waiting Time :</b> ${patient.waiting}</p>

<div class="btns">

<button onclick="completePatient(${patient.id})">
✅ Complete
</button>

<button onclick="deletePatient(${patient.id})">
❌ Delete
</button>

</div>

`;

        queue.appendChild(card);

    });

}
/* ===========================================
   COMPLETE PATIENT
=========================================== */

async function completePatient(id){

    const patient = patients.find(p => p.id == id);

    if(!patient) return;

    const success = await completePatientDB(id);

    if(!success) return;

    patient.status = "Completed";

    renderCompleted(patient);

    await loadPatientsFromDB();

}

/* ===========================================
   DELETE PATIENT
=========================================== */

async function deletePatient(id){

    if(!confirm("Delete this patient?"))
        return;

    const success = await deletePatientDB(id);

    if(!success) return;

    await loadPatientsFromDB();

}
/* ===========================================
   COMPLETED PATIENTS
=========================================== */

function renderCompleted(patient){

    const card = document.createElement("div");

    card.className = "patient-card completed";

    card.innerHTML = `

<h3>${patient.name}</h3>

<p><b>Priority :</b> ${patient.priority}</p>

<p><b>Doctor :</b> ${patient.doctor}</p>

<p><b>Symptom :</b> ${patient.symptom}</p>

<p><b>Status :</b> ✅ Completed</p>

`;

    completedQueue.prepend(card);

}
/* ===========================================
   DASHBOARD
=========================================== */

function updateDashboard(){

    document.getElementById("totalPatients").innerText = patients.length;

    let critical = 0;
    let urgent = 0;
    let moderate = 0;
    let normal = 0;
    let completed = 0;

    patients.forEach(patient=>{

        if(patient.priority==="Critical")
            critical++;

        else if(patient.priority==="Urgent")
            urgent++;

        else if(patient.priority==="Moderate")
            moderate++;

        else
            normal++;

        if(patient.status==="Completed")
            completed++;

    });

    document.getElementById("criticalPatients").innerText = critical;
    document.getElementById("urgentPatients").innerText = urgent;
    document.getElementById("moderatePatients").innerText = moderate;
    document.getElementById("normalPatients").innerText = normal;

    document.getElementById("completedPatients").innerText = completed;

    document.getElementById("todayPatients").innerText = patients.length;

    document.getElementById("averageWaiting").innerText =
        patients.length === 0
        ? "0 mins"
        : "15 mins";

}
/* ===========================================
   SEARCH PATIENT
=========================================== */

const searchBox = document.getElementById("searchPatient");

searchBox.addEventListener("keyup", function () {

    const value = this.value.toLowerCase();

    const cards = document.querySelectorAll(".patient-card");

    cards.forEach(card => {

        if (card.innerText.toLowerCase().includes(value)) {

            card.style.display = "";

        } else {

            card.style.display = "none";

        }

    });

});

/* ===========================================
   EMERGENCY POPUP
=========================================== */

function checkEmergency(patient){

    if(patient.priority !== "Critical")
        return;

    popup.style.display = "flex";

    popupMessage.innerHTML = `
    🚨 Critical Patient Arrived<br><br>
    <b>${patient.name}</b><br>
    ${patient.symptom}
    `;

    if(alarm){

        alarm.currentTime = 0;

        alarm.play().catch(()=>{});

    }

}

closePopup.addEventListener("click",()=>{

    popup.style.display="none";

});

/* ===========================================
   DARK MODE
=========================================== */

const themeBtn = document.getElementById("themeBtn");

themeBtn.addEventListener("click",()=>{

    document.body.classList.toggle("dark");

    if(document.body.classList.contains("dark")){

        themeBtn.innerHTML="☀ Light Mode";

    }

    else{

        themeBtn.innerHTML="🌙 Dark Mode";

    }

});

/* ===========================================
   INITIAL LOAD
=========================================== */

window.addEventListener("load",async()=>{

    await loadPatientsFromDB();

});

/* ===========================================
   LOAD PATIENTS FROM SUPABASE
=========================================== */

async function loadPatientsFromDB(){

    const {data,error}=await supabaseClient

    .from("patients")

    .select("*")

    .order("created_at",{ascending:true});

    if(error){

        console.error(error);

        return;

    }

    patients = data;
    sortQueue();
    updateDashboard();
}
form.addEventListener("submit", async function(e){

    console.log("Form Submitted");

    e.preventDefault();

});