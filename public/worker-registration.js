
const API = "https://bys-9pma.onrender.com";

const form = document.getElementById("workerForm");
const submitBtn = document.getElementById("submitBtn");
const formMessage = document.getElementById("formMessage");

document.getElementById("year").textContent =
    new Date().getFullYear();

// --------------------------------------------------
// FORM TYPE
// --------------------------------------------------

function getFormType() {
    const type = form.elements.namedItem("formType");

    return type ? String(type.value).trim() : "GENERAL";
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

        if (element) {
            if (element.type === "checkbox") {
                return element.checked;
            }

            if (element.type === "radio") {
                const selected = form.querySelector(
                    `input[name="${id}"]:checked`
                );

                return selected ? selected.value.trim() : "";
            }

            return String(element.value || "").trim();
        }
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
    return /^[6-9]\d{9}$/.test(value);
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

    const data = {

        // FORM IDENTIFICATION
        formType: formType,
        recruitmentLocation:
            formType === "TATA_PANTNAGAR" ? "Pantnagar" :
            formType === "TATA_SANAND" ? "Sanand" :
            formType === "TATA_PUNE" ? "Pune" : "General",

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

        // NEW COLLEGE INFORMATION
        collegeName: getValue("collegeName"),
        collegeContact: getValue("collegeContact"),

        passingYear: getValue("passingYear"),
        percentage: getValue("percentage"),

        // WORK EXPERIENCE
        experience: getValue("experience"),
        employmentStatus: getValue("employmentStatus"),
        company: getValue("company"),
        designation: getValue("designation"),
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

    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const data = buildRegistrationData();

    // MOBILE VALIDATION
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

    // COLLEGE CONTACT VALIDATION
    const collegeContact = String(
        data.collegeContact || ""
    ).trim();

    if (
        collegeContact &&
        collegeContact.toUpperCase() !== "N/A" &&
        !validMobile(cleanNumber(collegeContact))
    ) {
        showMessage(
            "College Contact Number में सही 10 अंकों का नंबर या N/A लिखें।",
            "error"
        );
        return;
    }

    // REQUIRED FIELDS
    if (
        !data.name ||
        !data.fatherName ||
        !data.state ||
        !data.district ||
        !data.address ||
        !data.qualification ||
        !data.experience ||
        !data.workType ||
        !data.collegeName ||
        !data.collegeContact
    ) {
        showMessage(
            "कृपया सभी जरूरी जानकारी भरें।",
            "error"
        );
        return;
    }

    if (!data.consent) {
        showMessage(
            "कृपया फॉर्म जमा करने से पहले पुष्टि स्वीकार करें।",
            "error"
        );
        return;
    }

    // CHECK FORM TYPE
    const allowedTypes = [
        "TATA_PANTNAGAR",
        "TATA_SANAND",
        "TATA_PUNE",
        "GENERAL"
    ];

    if (!allowedTypes.includes(data.formType)) {
        showMessage(
            "Form Type सही नहीं है। कृपया सही Registration Form खोलें।",
            "error"
        );
        return;
    }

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

        // DUPLICATE REGISTRATION
        if (response.status === 409) {
            showMessage(
                result.message ||
                "इस मोबाइल नंबर से Registration पहले से मौजूद है।",
                "error"
            );
            return;
        }

        // SERVER ERROR
        if (!response.ok) {
            showMessage(
                result.message ||
                "Registration जमा नहीं हो पाया। कृपया दोबारा प्रयास करें।",
                "error"
            );
            return;
        }

        // SUCCESS
        showMessage(
            `Registration सफलतापूर्वक जमा हो गया। Registration ID: ${result.registrationId || ""}`,
            "success"
        );

        form.reset();

        // Restore default date and other-field states
        document.querySelectorAll(
            "#workerForm select"
        ).forEach(select => {
            select.dispatchEvent(new Event("change"));
        });

    } catch (error) {

        console.error("Worker Registration Error:", error);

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
