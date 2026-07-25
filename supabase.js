/* ===========================================
   SUPABASE CONFIG
=========================================== */

const SUPABASE_URL = "https://jverbzlyrwasguzqrdih.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_aFZ1RkfaJAnkMS78wg7-6Q_yG0PcGYz";

const supabaseClient = supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);

/* ===========================================
   INSERT PATIENT
=========================================== */

async function savePatient(patient) {

    const { data, error } = await supabaseClient
        .from("patients")
        .insert([patient])
        .select();

    if (error) {
        console.error(error);
        alert(error.message);
        return false;
    }

    return true;
}

/* ===========================================
   LOAD PATIENTS
=========================================== */

async function loadPatientsFromDB() {

    const { data, error } = await supabaseClient
        .from("patients")
        .select("*")
        .order("created_at", { ascending: true });

    if (error) {
        console.error(error);
        return;
    }

    patients = data || [];

    sortQueue();
    renderQueue();
    updateDashboard();
}

/* ===========================================
   DELETE
=========================================== */

async function deletePatientDB(id) {

    const { error } = await supabaseClient
        .from("patients")
        .delete()
        .eq("id", id);

    if (error) console.error(error);
}

/* ===========================================
   COMPLETE
=========================================== */

async function completePatientDB(id) {

    const { error } = await supabaseClient
        .from("patients")
        .update({
            status: "Completed"
        })
        .eq("id", id);

    if (error) console.error(error);
}

/* ===========================================
   REALTIME
=========================================== */

supabaseClient
.channel("patients-channel")
.on(
    "postgres_changes",
    {
        event: "*",
        schema: "public",
        table: "patients"
    },
    () => {
        loadPatientsFromDB();
    }
)
.subscribe();

/* ===========================================
   AUTO LOAD
=========================================== */

window.onload = function () {
    loadPatientsFromDB();
};