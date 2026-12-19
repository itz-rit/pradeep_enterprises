export const values = [
  [
    "Integrity",
    "We believe in honesty, transparency and responsible professional conduct.",
  ],
  [
    "Customer Focus",
    "Understanding customer needs and providing clear, respectful and dependable assistance.",
  ],
  [
    "Professionalism",
    "Maintaining discipline, punctuality and accountability in every responsibility.",
  ],
  [
    "Quality",
    "Giving careful attention to service standards, technical work and customer communication.",
  ],
  [
    "Teamwork",
    "Working together through cooperation, mutual respect and effective communication.",
  ],
  [
    "Continuous Learning",
    "Encouraging skill development, technical knowledge and adaptability.",
  ],
  [
    "Safety",
    "Following appropriate safety procedures and responsible working practices.",
  ],
  [
    "Responsibility",
    "Taking ownership of assigned duties and maintaining accurate work updates.",
  ],
];
export const overview = [
  "Pradeep Enterprises is a home-appliance service business based in Dharmapuri, Tamil Nadu. We work as an authorised service partner for leading national and international brands, providing appliance servicing, technical assistance and customer support.",
  "Our operations bring together customer coordination, field engineering, technical troubleshooting and service management to support the everyday appliance service needs of our customers.",
  "Alongside our service operations, our diverse business activities create opportunities across technical services, hospitality, administration and digital operations.",
];
export const vision = [
  "To become a trusted name in home appliance services by focusing on dependable technical assistance, customer satisfaction and professional excellence, while creating meaningful opportunities for people to develop their skills and careers.",
  "To provide reliable appliance service and technical support through responsible service practices, effective customer communication, continuous learning and a commitment to quality, safety and integrity.",
];
export const incentive = "₹15,000";
export const reasons = [
  [
    "Earning Opportunities",
    "Explore the advertised monthly salaries and additional performance-based incentive opportunities.",
  ],
  [
    "Performance Incentives",
    "Eligible employees can earn up to " +
      incentive +
      " in additional monthly performance incentives, depending on attendance, work activity, individual results and applicable policy.",
  ],
  [
    "Technical Skill Development",
    "Learn practical appliance service skills through the Helper / Service Trainee opportunity.",
  ],
  [
    "Opportunities For Freshers",
    "Entry-level candidates can explore the Helper / Service Trainee role with training provided.",
  ],
  [
    "Petrol Allowance",
    "Free petrol allowance for eligible work-related travel, subject to company policy.",
  ],
  [
    "Staff Accommodation",
    "Free staff accommodation after completing one year of service, subject to company policy and availability.",
  ],
  [
    "Mobile Expense Support",
    "Monthly mobile expense support for eligible employees as per company policy.",
  ],
  [
    "Provident Fund",
    "PF coverage for eligible employees in accordance with applicable EPF rules.",
  ],
  [
    "Professional Work Culture",
    "A workplace that values punctuality, honesty, discipline, safety, respect and teamwork.",
  ],
  [
    "Diverse Career Opportunities",
    "Explore different professional environments across the company's business activities.",
  ],
];
export const benefits = [4, 5, 6, 1, 7].map((i) => reasons[i]);
export const contacts = {
  Primary: "93844 24111",
  Recruitment: "93844 24222",
  Additional: "93844 24333",
};
export const numberFor = (phone: string) => "91" + phone.replaceAll(" ", "");
export const whatsapp = (number: string, message: string) =>
  "https://wa.me/" + number + "?text=" + encodeURIComponent(message);
export const privacy =
  "Your information is used only to prepare your WhatsApp enquiry. This website does not collect or store your personal details. You can review the message before sending it.";
export const origin = (
  process.env.SITE_URL || "https://pradeep-enterprises-eight.vercel.app"
).replace(/\/$/, "");
export const pages = [
  "about",
  "services",
  "jobs",
  "contact",
  "benefits",
  "privacy",
  "faq",
];
export const appliances = [
  "Air Conditioner",
  "Refrigerator",
  "Washing Machine",
  "Other Home Appliance",
];
