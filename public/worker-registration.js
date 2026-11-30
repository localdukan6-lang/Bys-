
const API = "https://bys-9pma.onrender.com";

const form = document.getElementById("workerForm");
const submitBtn = document.getElementById("submitBtn");
const formMessage = document.getElementById("formMessage");

// --------------------------------------------------
// INITIAL CHECK
// --------------------------------------------------

if (!form || !submitBtn || !formMessage) {

    console.error("Worker Registration Form elements not found.");

} else {

    const yearElement = document.getElementById("year");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }

    // --------------------------------------------------
    // FORM TYPE
    // --------------------------------------------------

    function getFormType() {

        const type = form.elements.namedItem("formType");

        const value = type
            ? String(type.value).trim().toUpperCase()
            : "GENERAL";

        return value || "GENERAL";
    }

    // --------------------------------------------------
    // MESSAGE
    // --------------------------------------------------

    function showMessage(message, type) {

        formMessage.textContent = message;
        formMessage.className = type;
        formMessage.style.display = message ? "block" : "none";

    }

    // --------------------------------------------------
    // FIELD HELPERS
    // --------------------------------------------------

    function getValue(...ids) {

        for (const id of ids) {

            const element =
                document.getElementById(id) ||
                form.elements.namedItem(id);

            if (!element) continue;

            if (element.type === "checkbox") {
                return element.checked;
            }

            if (element.type === "radio") {

                const selected = form.querySelector(
                    `input[name="${id}"]:checked`
                );

                return selected
                    ? selected.value.trim()
                    : "";
            }

            return String(element.value || "").trim();
        }

        return "";
    }

    // --------------------------------------------------
    // COLLECT ALL FORM FIELDS
    // --------------------------------------------------

    function collectFormFields() {

        const fields = {};

        for (const element of form.elements) {

            if (!element.name || element.disabled) continue;

            if (element.type === "checkbox") {

                fields[element.name] = element.checked;

            } else if (element.type === "radio") {

                if (element.checked) {
                    fields[element.name] = element.value;
                }

            } else if (
                element.type !== "submit" &&
                element.type !== "button"
            ) {

                fields[element.name] =
                    String(element.value || "").trim();

            }
        }

        return fields;
    }

    // --------------------------------------------------
    // MOBILE NORMALIZATION
    // --------------------------------------------------

    function cleanNumber(value) {

        let mobile = String(value || "").replace(/\D/g, "");

        if (mobile.length === 12 && mobile.startsWith("91")) {
            mobile = mobile.slice(2);
        }

        if (mobile.length === 11 && mobile.startsWith("0")) {
            mobile = mobile.slice(1);
        }

        return mobile;
    }

    function validMobile(value) {

        return /^[6-9]\d{9}$/.test(String(value || ""));

    }

    // --------------------------------------------------
    // BUILD REGISTRATION DATA
    // --------------------------------------------------

    function buildRegistrationData() {

        const mobile = cleanNumber(getValue("mobile"));

        const whatsapp = cleanNumber(getValue("whatsapp"));

        const alternateMobile = cleanNumber(
            getValue("alternateMobile")
        );

        const formType = getFormType();

        const locationMap = {

            GENERAL: "General",
            TATA_PANTNAGAR: "Pantnagar",
            TATA_SANAND: "Sanand",
            TATA_PUNE: "Pune"

        };

        const rawCollegeContact =
            getValue("collegeContact");

        const collegeContact =
            rawCollegeContact.toUpperCase() === "N/A"
                ? "N/A"
                : cleanNumber(rawCollegeContact);

        const data = {

            // FORM IDENTIFICATION

            formType: formType,

            recruitmentLocation:
                locationMap[formType] || "General",

            // PERSONAL INFORMATION

            name: getValue("name"),
            fatherName: getValue("fatherName"),
            motherName: getValue("motherName"),
            dob: getValue("dob"),
            gender: getValue("gender"),
            otherGender: getValue("otherGender"),
            maritalStatus: getValue("maritalStatus"),
            otherMaritalStatus: getValue("otherMaritalStatus"),
            category: getValue("category"),
            otherCategory: getValue("otherCategory"),
            nationality: getValue("nationality"),

            // CONTACT INFORMATION

            mobile: mobile,
            whatsapp: whatsapp,
            alternateMobile: alternateMobile,
            email: getValue("email"),

            // ADDRESS INFORMATION

            country: getValue("country"),
            state: getValue("state"),
            district: getValue("district"),
            city: getValue("city"),
            tehsil: getValue("tehsil"),
            postOffice: getValue("postOffice"),
            pincode: getValue("pincode"),
            address: getValue("address"),

            // EDUCATION INFORMATION

            qualification: getValue("qualification"),
            otherQualification: getValue("otherQualification"),
            course: getValue("course"),
            institute: getValue("institute"),

            // COLLEGE INFORMATION

            collegeName: getValue("collegeName"),
            collegeContact: collegeContact,
            passingYear: getValue("passingYear"),
            percentage: getValue("percentage"),

            // WORK EXPERIENCE
            // Optional fields supported for older forms

            experience: getValue("experience"),
            employmentStatus: getValue("employmentStatus"),
            company: getValue("company"),
            designation: getValue("designation"),

            // INDUSTRY INFORMATION

            industry: getValue("industry"),
            otherIndustry: getValue("otherIndustry"),

            // JOB PREFERENCE

            workType: getValue("workType"),
            otherWorkType: getValue("otherWorkType"),
            preferredLocation: getValue("preferredLocation"),
            expectedSalary: getValue("expectedSalary"),
            preferredShift: getValue("preferredShift"),
            relocation: getValue("relocation"),

            // ADDITIONAL INFORMATION

            skills: getValue("skills"),
            message: getValue("message"),

            // CONSENT

            consent: Boolean(
                document.getElementById("consent")?.checked
            )

        };

        return {
            ...collectFormFields(),
            ...data
        };
    }

    // --------------------------------------------------
    // SUBMIT PROTECTION
    // --------------------------------------------------

    let isSubmitting = false;

    form.addEventListener("submit", async function(e) {

        e.preventDefault();

        if (isSubmitting) return;

        showMessage("", "");

        // ----------------------------------------------
        // HTML VALIDATION
        // ----------------------------------------------

        if (!form.checkValidity()) {

            form.reportValidity();
            return;

        }

        const data = buildRegistrationData();

        // ----------------------------------------------
        // FORM TYPE VALIDATION
        // ----------------------------------------------

        const allowedTypes = [

            "GENERAL",
            "TATA_PANTNAGAR",
            "TATA_SANAND",
            "TATA_PUNE"

        ];

        if (!allowedTypes.includes(data.formType)) {

            showMessage(
                "Form Type सही नहीं है। कृपया सही Registration Form खोलें।",
                "error"
            );

            return;
        }

        // ----------------------------------------------
        // MOBILE VALIDATION
        // ----------------------------------------------

        if (!validMobile(data.mobile)) {

            showMessage(
                "कृपया सही 10 अंकों का मोबाइल नंबर दर्ज करें।",
                "error"
            );

            return;
        }

        if (data.whatsapp && !validMobile(data.whatsapp)) {

            showMessage(
                "कृपया सही WhatsApp नंबर दर्ज करें।",
                "error"
            );

            return;
        }

        if (
            data.alternateMobile &&
            !validMobile(data.alternateMobile)
        ) {

            showMessage(
                "कृपया सही Alternate Mobile Number दर्ज करें।",
                "error"
            );

            return;
        }

        // ----------------------------------------------
        // REQUIRED BASIC FIELDS
        // ----------------------------------------------

        if (

            !data.name ||
            !data.fatherName ||
            !data.dob ||
            !data.gender ||
            !data.state ||
            !data.district ||
            !data.city ||
            !data.pincode ||
            !data.address ||
            !data.qualification ||
            !data.collegeName ||
            !data.workType

        ) {

            showMessage(
                "कृपया सभी जरूरी जानकारी भरें।",
                "error"
            );

            return;
        }

        // ----------------------------------------------
        // COLLEGE VALIDATION
        // ----------------------------------------------

        if (data.formType !== "GENERAL") {

            if (!data.collegeName) {

                showMessage(
                    "कृपया College / Institute Name भरें।",
                    "error"
                );

                return;
            }

            if (!data.collegeContact) {

                showMessage(
                    "College Contact Number भरें। नंबर उपलब्ध नहीं है तो N/A लिखें।",
                    "error"
                );

                return;
            }

            if (

                data.collegeContact !== "N/A" &&
                !validMobile(data.collegeContact)

            ) {

                showMessage(
                    "College Contact Number में सही 10 अंकों का नंबर या N/A लिखें।",
                    "error"
                );

                return;
            }
        }

        // ----------------------------------------------
        // EMAIL VALIDATION
        // ----------------------------------------------

        if (

            data.email &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)

        ) {

            showMessage(
                "कृपया सही Email Address दर्ज करें।",
                "error"
            );

            return;
        }

        // ----------------------------------------------
        // PINCODE VALIDATION
        // ----------------------------------------------

        if (!/^\d{6}$/.test(data.pincode)) {

            showMessage(
                "कृपया सही 6 अंकों का PIN Code दर्ज करें।",
                "error"
            );

            return;
        }

        // ----------------------------------------------
        // DOB VALIDATION
        // ----------------------------------------------

        if (data.dob) {

            const dobDate = new Date(data.dob + "T00:00:00");

            if (
                Number.isNaN(dobDate.getTime()) ||
                dobDate > new Date()
            ) {

                showMessage(
                    "कृपया सही Date of Birth दर्ज करें।",
                    "error"
                );

                return;
            }
        }

        // ----------------------------------------------
        // OTHER FIELD VALIDATION
        // ----------------------------------------------

        const otherChecks = [

            ["gender", "otherGender", "Gender"],
            ["maritalStatus", "otherMaritalStatus", "Marital Status"],
            ["category", "otherCategory", "Category"],
            ["qualification", "otherQualification", "Qualification"],
            ["industry", "otherIndustry", "Industry"],
            ["workType", "otherWorkType", "Work Type"]

        ];

        for (const [selectName, otherName, label] of otherChecks) {

            if (
                getValue(selectName) === "Other" &&
                !getValue(otherName)
            ) {

                showMessage(
                    `कृपया Other ${label} दर्ज करें।`,
                    "error"
                );

                return;
            }
        }

        // ----------------------------------------------
        // CONSENT VALIDATION
        // ----------------------------------------------

        if (!data.consent) {

            showMessage(
                "कृपया फॉर्म जमा करने से पहले पुष्टि स्वीकार करें।",
                "error"
            );

            return;
        }

        // ----------------------------------------------
        // SUBMIT TO API
        // ----------------------------------------------

        isSubmitting = true;

        submitBtn.disabled = true;
        submitBtn.textContent = "Submitting...";

        try {

            const response = await fetch(
                `${API}/api/workers/register`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(data)
                }
            );

            let result = {};

            try {

                result = await response.json();

            } catch {

                result = {};

            }

            // ------------------------------------------
            // DUPLICATE REGISTRATION
            // ------------------------------------------

            if (response.status === 409) {

                showMessage(
                    result.message ||
                    "इस मोबाइल नंबर से Registration पहले से मौजूद है।",
                    "error"
                );

                return;
            }

            // ------------------------------------------
            // SERVER ERROR
            // ------------------------------------------

            if (!response.ok) {

                showMessage(
                    result.message ||
                    `Registration जमा नहीं हो पाया। Error: ${response.status}`,
                    "error"
                );

                return;
            }

            // ------------------------------------------
            // SUCCESS
            // ------------------------------------------

            showMessage(
                `Registration सफलतापूर्वक जमा हो गया। Registration ID: ${result.registrationId || "Received"}`,
                "success"
            );

            form.reset();

            // ------------------------------------------
            // RESTORE CONDITIONAL FIELDS
            // ------------------------------------------

            form.querySelectorAll("select").forEach(select => {

                select.dispatchEvent(
                    new Event("change", { bubbles: true })
                );

            });

        } catch (error) {

            console.error(
                "Worker Registration Error:",
                error
            );

            showMessage(
                "Server से संपर्क नहीं हो पाया। कृपया थोड़ी देर बाद प्रयास करें।",
                "error"
            );

        } finally {

            isSubmitting = false;

            submitBtn.disabled = false;
            submitBtn.textContent = "Submit Registration";

        }

    });

}
