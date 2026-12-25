// Each chapter opens a task, fills in its controls and saves the resulting dashboard state.
const input = (label, value) => ({ label, value, type: "text" });
const choose = (label, options, value) => ({
    label,
    options,
    value,
    type: "radio",
});
const check = (label) => ({ label, type: "checkbox" });

export const workflows = {
    cafe: {
        initial: [["Oat milk", "Opening count due", "To count", "neutral"]],
        summary:
            "Count the remaining cartons before placing the morning order.",
        tasks: [
            {
                open: "Count oat milk",
                context: "Oat milk · 1 litre cartons",
                fields: [
                    input("Cartons on hand", "4"),
                    check("Include the fridge stock"),
                ],
                save: "Save count",
            },
            {
                open: "Check stock level",
                context: "Oat milk · 4 cartons counted",
                fields: [
                    input("Minimum stock", "8"),
                    choose(
                        "When stock is low",
                        ["Flag for reorder", "Notify only"],
                        0,
                    ),
                ],
                save: "Apply stock rule",
            },
            {
                open: "Prepare reorder",
                context: "Oat milk · Restock to 16 cartons",
                fields: [
                    input("Order quantity", "12"),
                    choose("Delivery", ["Today · 2 PM", "Tomorrow · 9 AM"], 1),
                ],
                save: "Request approval",
            },
            {
                open: "Review request",
                context: "12 cartons · Tomorrow at 9 AM",
                fields: [
                    check("Supplier and quantity verified"),
                    check("Delivery slot confirmed"),
                ],
                save: "Approve reorder",
            },
        ],
    },
    beauty: {
        initial: [null, ["3:30 PM", "Manicure · Lina Ong", "Booked", "green"]],
        summary:
            "Lina has cancelled her afternoon manicure. Two guests are on the waitlist.",
        tasks: [
            {
                open: "Manage appointment",
                context: "Lina Ong · 3:30 PM manicure",
                fields: [
                    choose(
                        "Appointment change",
                        ["Reschedule", "Cancel appointment"],
                        1,
                    ),
                    check("Release slot to waitlist"),
                ],
                save: "Update slot",
            },
            {
                open: "Find waiting guests",
                context: "Manicure · 30 minutes",
                fields: [
                    choose("Availability", ["This afternoon", "Tomorrow"], 0),
                    check("Match service duration"),
                ],
                save: "Check availability",
            },
            {
                open: "Choose a guest",
                context: "Today · 3:30 PM",
                fields: [
                    choose(
                        "Waitlist",
                        ["Mei Tan · Free today", "Sofia Lee · Tomorrow"],
                        0,
                    ),
                    check("Hold for 10 minutes"),
                ],
                save: "Hold for Mei",
            },
            {
                open: "Confirm booking",
                context: "Mei Tan · 3:30 PM manicure",
                fields: [
                    check("Guest accepted the time"),
                    check("Send appointment reminder"),
                ],
                save: "Book appointment",
            },
        ],
    },
    education: {
        initial: [
            ["Weekend English", "Saturday · 1 place left", "Open", "blue"],
        ],
        summary:
            "A parent is looking for an English class on Saturday mornings.",
        tasks: [
            {
                open: "Add enquiry",
                context: "Weekend English",
                fields: [
                    input("Learner name", "Alya Rahim"),
                    choose("Preferred class", ["Saturday AM", "Sunday AM"], 0),
                ],
                save: "Save enquiry",
            },
            {
                open: "Check class roster",
                context: "Alya Rahim · Weekend English",
                fields: [
                    choose(
                        "Saturday sessions",
                        ["10 AM · 1 place", "2 PM · 4 places"],
                        0,
                    ),
                    check("Reserve until Friday"),
                ],
                save: "Offer place",
            },
            {
                open: "Enrol Alya",
                context: "Saturday · 10 AM · Room 3",
                fields: [
                    check("Registration received"),
                    check("Send first lesson details"),
                ],
                save: "Confirm enrolment",
            },
            {
                open: "Take attendance",
                context: "Weekend English · Lesson 1",
                fields: [
                    choose("Alya Rahim", ["Present", "Absent"], 0),
                    input("Class note", "Joined on time"),
                ],
                save: "Save attendance",
            },
        ],
    },
    hospitality: {
        initial: [
            ["Room 204", "Standard arrival · 3 PM", "Scheduled", "neutral"],
        ],
        summary: "The guest in Room 204 has requested an earlier check-in.",
        tasks: [
            {
                open: "Log guest request",
                context: "Room 204 · Early arrival",
                fields: [
                    input("Arrival time", "12:30 PM"),
                    check("Prioritise room preparation"),
                ],
                save: "Save request",
            },
            {
                open: "Assign preparation",
                context: "Room 204 · Due before 12:30 PM",
                fields: [
                    choose(
                        "Housekeeping team",
                        ["Floor 2 · Available", "Floor 3 · Busy"],
                        0,
                    ),
                    check("Mark as priority"),
                ],
                save: "Assign room",
            },
            {
                open: "Inspect room",
                context: "Room 204 · Final inspection",
                fields: [
                    check("Fresh linen and towels"),
                    check("Bathroom inspected"),
                    check("Amenities replenished"),
                ],
                save: "Mark room ready",
            },
            {
                open: "Notify front desk",
                context: "Room 204 · Inspection passed",
                fields: [
                    input("Message", "Ready for early check-in"),
                    check("Send to arrivals desk"),
                ],
                save: "Send update",
            },
        ],
    },
    logistics: {
        initial: [
            ["D-104", "Bay A · 2 cartons", "Queued", "neutral"],
            ["D-105", "Bay B · 1 carton", "Queued", "neutral"],
            ["D-106", "Bay C · 4 cartons", "Queued", "neutral"],
        ],
        summary:
            "Three afternoon deliveries are waiting for a route and driver.",
        tasks: [
            {
                open: "Create route",
                context: "Route R-12 · Afternoon run",
                fields: [
                    check("D-104 · Bay A"),
                    check("D-105 · Bay B"),
                    check("D-106 · Bay C"),
                ],
                save: "Group deliveries",
            },
            {
                open: "Assign a driver",
                context: "Route R-12 · 3 stops · 7 cartons",
                fields: [
                    choose(
                        "Available drivers",
                        ["Aina · Van 04", "Arun · Van 08"],
                        0,
                    ),
                    check("Include bay instructions"),
                ],
                save: "Dispatch route",
            },
            {
                open: "Record drop-off",
                context: "D-104 · Bay A · 2:14 PM",
                fields: [
                    input("Receipt reference", "RC-104"),
                    check("Attach signed receipt"),
                ],
                save: "Confirm delivery",
            },
            {
                open: "Verify delivery",
                context: "D-104 · Receipt RC-104",
                fields: [
                    check("All 2 cartons received"),
                    check("Proof of delivery reviewed"),
                ],
                save: "Close shipment",
            },
        ],
    },
    manufacturing: {
        initial: [["Line 2", "Packing station", "Running", "green"]],
        summary:
            "The operator has noticed an alignment problem on the packing line.",
        tasks: [
            {
                open: "Log an issue",
                context: "Line 2 · Packing station",
                fields: [
                    input("Issue", "Labels off centre"),
                    input("Batch", "B-42"),
                ],
                save: "Save issue",
            },
            {
                open: "Request inspection",
                context: "I-206 · Line 2 · Batch B-42",
                fields: [
                    choose("Assign to", ["Maintenance", "Quality team"], 0),
                    check("Flag affected batch"),
                ],
                save: "Assign inspection",
            },
            {
                open: "Record repair",
                context: "Line 2 · Label alignment",
                fields: [
                    input("Action taken", "Adjusted label guide"),
                    check("Sample passed inspection"),
                ],
                save: "Verify repair",
            },
            {
                open: "Prepare handover",
                context: "I-206 · Repair verified",
                fields: [
                    input("Next shift note", "Check the next batch"),
                    check("Include inspection record"),
                ],
                save: "Save shift log",
            },
        ],
    },
};
