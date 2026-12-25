import os
from datetime import date, timedelta
from decimal import Decimal
from django.core.management.base import BaseCommand
from django.utils import timezone

from accounts.models import User
from applications.models import Application
from assessments.models import Assessment, AssessmentQuestion, AssessmentResult
from businesses.models import BusinessProfile
from jobs.models import Job, JobRequirement
from matching.engine import compute_match
from notifications.models import Notification
from portfolios.models import Portfolio
from reports.models import Report
from reviews.models import Review
from skills.models import Skill, SkillCategory
from students.models import Certificate, StudentProfile, StudentSkill


CATEGORIES_AND_SKILLS = [
    ("Web Development", "Code2", "Full-stack and frontend websites, landing pages, and web apps.", ["React.js", "Django", "HTML/CSS", "JavaScript", "WordPress", "REST APIs"]),
    ("Graphic Design", "Palette", "Logos, posters, social creatives, and brand identity assets.", ["Adobe Photoshop", "Adobe Illustrator", "Canva", "Logo Design"]),
    ("Video Editing", "Video", "Short reels, YouTube edits, promo videos, and motion graphics.", ["Premiere Pro", "After Effects", "DaVinci Resolve", "Reels Editing"]),
    ("Photography", "Camera", "Event coverage, product shoots, and photo retouching.", ["Product Photography", "Event Photography", "Lightroom"]),
    ("Content Writing", "PenTool", "Blogs, website copy, Malayalam/English writing, and SEO articles.", ["Copywriting", "SEO Writing", "Malayalam Content", "Blog Writing"]),
    ("Data Entry", "Database", "Spreadsheets, CRM updates, catalog digitization, and typing.", ["Microsoft Excel", "Google Sheets", "Data Cleaning"]),
    ("Digital Marketing", "TrendingUp", "Meta Ads, Google Ads, SEO campaigns, and lead generation.", ["Google Ads", "Meta Ads", "SEO", "Email Marketing"]),
    ("Programming", "Terminal", "Automation scripts, Python tools, Java/C++ fixes, and APIs.", ["Python", "SQL", "Node.js", "Git & GitHub"]),
    ("UI/UX Design", "Layout", "Wireframes, Figma prototypes, mobile app interfaces, and audits.", ["Figma", "Wireframing", "Prototyping"]),
    ("Social Media Management", "Share2", "Content calendars, Instagram management, and community growth.", ["Instagram Growth", "Content Calendar", "Community Management"]),
    ("Computer Hardware Support", "Cpu", "PC troubleshooting, OS installs, LAN setup, and repair.", ["PC Troubleshooting", "Network Setup", "Windows & Linux"]),
    ("Event Management", "Calendar", "Campus/local event coordination, logistics, and hospitality.", ["Event Coordination", "Anchor / Hosting"]),
    ("Mobile App Development", "Smartphone", "Android, Flutter, and React Native micro-projects.", ["Flutter", "React Native"]),
    ("Accounting & Bookkeeping", "Calculator", "GST invoicing, Tally entries, and expense tracking.", ["Tally Prime", "Bookkeeping"]),
    ("Translation & Subtitling", "Languages", "English-Malayalam translation, captions, and voiceovers.", ["English-Malayalam Translation", "Subtitling"]),
]

DEMO_STUDENTS = [
    ("Arjun Nair", "arjun.nair@demo.skillbridge.local", "Ernakulam", "Kochi", "B.Sc. Computer Science", "CUSAT Kochi", "Full-stack React & Django Developer", "available_now", ["React.js", "Django", "JavaScript", "Python", "REST APIs", "Git & GitHub"]),
    ("Meera Krishnan", "meera.krishnan@demo.skillbridge.local", "Thiruvananthapuram", "Trivandrum", "B.Tech IT", "CET Trivandrum", "UI/UX Designer & Figma Specialist", "flexible", ["Figma", "Wireframing", "Prototyping", "HTML/CSS", "Canva"]),
    ("Faisal Rahman", "faisal.rahman@demo.skillbridge.local", "Kozhikode", "Kozhikode", "BCA", "Farook College", "Video Editor & Reels Creator", "part_time", ["Premiere Pro", "After Effects", "Reels Editing", "DaVinci Resolve"]),
    ("Ananya Menon", "ananya.menon@demo.skillbridge.local", "Thrissur", "Thrissur", "B.A. English", "St. Thomas College", "Content Writer & SEO Specialist", "available_now", ["Copywriting", "SEO Writing", "Blog Writing", "Malayalam Content", "Social Media Management" if False else "Content Calendar"]),
    ("Karthik Varma", "karthik.varma@demo.skillbridge.local", "Kottayam", "Kottayam", "B.Sc. CS", "CMS College", "Python Automation & Data Analyst", "full_time", ["Python", "SQL", "Microsoft Excel", "Data Cleaning", "Django"]),
    ("Sneha Joseph", "sneha.joseph@demo.skillbridge.local", "Alappuzha", "Alappuzha", "B.Com", "SD College", "Digital Marketing & Meta Ads Executive", "flexible", ["Meta Ads", "Google Ads", "SEO", "Instagram Growth", "Canva"]),
    ("Rohan Mathew", "rohan.mathew@demo.skillbridge.local", "Ernakulam", "Kakkanad", "B.Tech CS", "MEC Kochi", "Flutter & React Native App Developer", "available_now", ["Flutter", "React Native", "JavaScript", "React.js", "Git & GitHub"]),
    ("Divya Suresh", "divya.suresh@demo.skillbridge.local", "Palakkad", "Palakkad", "B.Sc. Multimedia", "Victoria College", "Brand Identity & Graphic Designer", "part_time", ["Adobe Photoshop", "Adobe Illustrator", "Logo Design", "Canva"]),
    ("Nikhil Das", "nikhil.das@demo.skillbridge.local", "Kannur", "Kannur", "Diploma Hardware", "Govt Polytechnic Kannur", "PC Repair & Office Network Technician", "available_now", ["PC Troubleshooting", "Network Setup", "Windows & Linux"]),
    ("Lakshmi Priya", "lakshmi.priya@demo.skillbridge.local", "Kollam", "Kollam", "B.Com Finance", "FMN College", "Tally Bookkeeping & Excel Specialist", "flexible", ["Tally Prime", "Bookkeeping", "Microsoft Excel", "Google Sheets"]),
    ("Aditya Pillai", "aditya.pillai@demo.skillbridge.local", "Thiruvananthapuram", "Kazhakootam", "MCA", "University of Kerala", "WordPress & Frontend Developer", "available_now", ["WordPress", "HTML/CSS", "JavaScript", "React.js", "SEO"]),
    ("Hana Ashraf", "hana.ashraf@demo.skillbridge.local", "Malappuram", "Manjeri", "B.A. Mass Comm", "Unity College", "Social Media & Video Storyteller", "flexible", ["Instagram Growth", "Content Calendar", "Reels Editing", "Premiere Pro", "Community Management"]),
    ("Vishnu Prasad", "vishnu.prasad@demo.skillbridge.local", "Idukki", "Thodupuzha", "B.Sc. Visual Arts", "Newman College", "Product & Tourism Photographer", "part_time", ["Product Photography", "Event Photography", "Lightroom", "Adobe Photoshop"]),
    ("Aiswarya Raj", "aiswarya.raj@demo.skillbridge.local", "Wayanad", "Kalpetta", "M.A. English", "WMO College", "Translator, Subtitler & Copywriter", "available_now", ["English-Malayalam Translation", "Subtitling", "Copywriting", "Malayalam Content"]),
    ("Siddharth Nambiar", "siddharth.nambiar@demo.skillbridge.local", "Kozhikode", "Kozhikode", "B.Tech ECE", "NIT Calicut", "Node.js & REST API Engineer", "part_time", ["Node.js", "JavaScript", "SQL", "REST APIs", "Git & GitHub"]),
    ("Gopika Chandran", "gopika.chandran@demo.skillbridge.local", "Pathanamthitta", "Thiruvalla", "BBA", "Mar Thoma College", "Event Coordinator & Host", "flexible", ["Event Coordination", "Anchor / Hosting", "Instagram Growth", "Canva"]),
    ("Sooraj Mohan", "sooraj.mohan@demo.skillbridge.local", "Kasaragod", "Kasaragod", "B.Sc. IT", "Govt College Kasaragod", "Web Designer & Data Entry Specialist", "available_now", ["HTML/CSS", "WordPress", "Google Sheets", "Microsoft Excel", "Data Cleaning"]),
    ("Neha Varghese", "neha.varghese@demo.skillbridge.local", "Ernakulam", "Edappally", "B.Des", "SCMS Kochi", "UI/UX & Brand Designer", "flexible", ["Figma", "Prototyping", "Adobe Illustrator", "Logo Design", "Wireframing"]),
    ("Akash Benny", "akash.benny@demo.skillbridge.local", "Kottayam", "Pala", "B.Tech CS", "St. Joseph's Pala", "Python & Django Backend Builder", "available_now", ["Python", "Django", "SQL", "REST APIs", "Windows & Linux"]),
    ("Parvathy S", "parvathy.s@demo.skillbridge.local", "Thrissur", "Irinjalakuda", "B.Sc. CS", "Christ College", "Email Marketing & SEO Analyst", "part_time", ["SEO", "Email Marketing", "Google Ads", "Blog Writing", "Google Sheets"]),
]

DEMO_BUSINESSES = [
    ("Malabar Roast Co. [DEMO]", "malabar.roast@demo.skillbridge.local", "Kozhikode", "Kozhikode", "Food & Specialty Coffee", "Artisanal coffee roastery in Kozhikode seeking digital creatives and web support."),
    ("Kochi Harbour Tech [DEMO]", "harbour.tech@demo.skillbridge.local", "Ernakulam", "Kakkanad", "Software & SaaS", "Boutique software studio building tools for Kerala SMEs."),
    ("Backwater Trails Hospitality [DEMO]", "backwater.trails@demo.skillbridge.local", "Alappuzha", "Alappuzha", "Tourism & Hospitality", "Eco-friendly homestay and houseboat network across Alappuzha."),
    ("GreenLeaf Organics [DEMO]", "greenleaf@demo.skillbridge.local", "Wayanad", "Kalpetta", "Organic Retail", "Farm-direct spices and organic produce marketplace."),
    ("Trivandrum FitClub [DEMO]", "fitclub.tvm@demo.skillbridge.local", "Thiruvananthapuram", "Kazhakootam", "Fitness & Wellness", "Modern fitness studio chain looking for reels, ads, and app support."),
    ("Thrissur Heritage Silks [DEMO]", "heritage.silks@demo.skillbridge.local", "Thrissur", "Thrissur", "Fashion & Retail", "Traditional Kerala handloom boutique expanding online."),
    ("Kottayam EduCare [DEMO]", "educare.ktm@demo.skillbridge.local", "Kottayam", "Kottayam", "Education & Coaching", "Coaching centre and ed-tech platform for university students."),
    ("Vembanad Events [DEMO]", "vembanad.events@demo.skillbridge.local", "Ernakulam", "Kochi", "Event Management", "Boutique corporate and wedding event planners in Ernakulam."),
    ("Kannur Weaves Studio [DEMO]", "kannur.weaves@demo.skillbridge.local", "Kannur", "Kannur", "Textiles & E-commerce", "Handcrafted home textile brand exporting worldwide."),
    ("Palakkad AgriLink [DEMO]", "agrilink.pkd@demo.skillbridge.local", "Palakkad", "Palakkad", "AgriTech", "Local supply-chain startup connecting farmers and retailers."),
]

JOB_TEMPLATES = [
    ("Build Responsive Landing Page in React", "Web Development", 0, 8500, "remote", "Ernakulam", ["React.js", "JavaScript", "HTML/CSS"]),
    ("Django REST API for Order Tracking", "Web Development", 1, 14000, "remote", "Ernakulam", ["Django", "Python", "REST APIs", "SQL"]),
    ("Design Minimalist Logo & Packaging Labels", "Graphic Design", 0, 5000, "remote", "Kozhikode", ["Logo Design", "Adobe Illustrator", "Adobe Photoshop"]),
    ("Edit 8 Instagram Reels for Coffee Launch", "Video Editing", 0, 4800, "remote", "Kozhikode", ["Reels Editing", "Premiere Pro", "After Effects"]),
    ("Houseboat Tourism Product Photography", "Photography", 2, 7500, "onsite", "Alappuzha", ["Product Photography", "Event Photography", "Lightroom"]),
    ("Write 6 SEO Blog Posts on Kerala Spices", "Content Writing", 3, 4200, "remote", "Wayanad", ["SEO Writing", "Blog Writing", "Copywriting"]),
    ("Clean & Format 2,000 Row Product Sheet", "Data Entry", 3, 2500, "remote", "Wayanad", ["Microsoft Excel", "Google Sheets", "Data Cleaning"]),
    ("Run Meta Ads Campaign for Gym Memberships", "Digital Marketing", 4, 9000, "hybrid", "Thiruvananthapuram", ["Meta Ads", "Google Ads", "Instagram Growth"]),
    ("Automate Daily CSV Sales Report in Python", "Programming", 1, 6000, "remote", "Ernakulam", ["Python", "SQL", "Data Cleaning"]),
    ("Redesign Mobile Booking Flow in Figma", "UI/UX Design", 2, 11000, "remote", "Alappuzha", ["Figma", "Wireframing", "Prototyping"]),
    ("Manage Instagram Calendar for 30 Days", "Social Media Management", 5, 6500, "hybrid", "Thrissur", ["Content Calendar", "Instagram Growth", "Canva"]),
    ("Set Up Office Wi-Fi & 6 Workstations", "Computer Hardware Support", 6, 4500, "onsite", "Kottayam", ["Network Setup", "PC Troubleshooting", "Windows & Linux"]),
    ("Coordinate Tech Meetup Registration Desk", "Event Management", 7, 3500, "onsite", "Ernakulam", ["Event Coordination", "Anchor / Hosting"]),
    ("Build Flutter MVP Screen Pack (5 Screens)", "Mobile App Development", 4, 15000, "remote", "Thiruvananthapuram", ["Flutter", "Git & GitHub", "Prototyping"]),
    ("Monthly GST Bookkeeping & Tally Entry", "Accounting & Bookkeeping", 8, 5500, "hybrid", "Kannur", ["Tally Prime", "Bookkeeping", "Microsoft Excel"]),
    ("Translate Website Copy English to Malayalam", "Translation & Subtitling", 5, 3800, "remote", "Thrissur", ["English-Malayalam Translation", "Malayalam Content"]),
    ("WordPress WooCommerce Store Setup", "Web Development", 8, 12000, "remote", "Kannur", ["WordPress", "HTML/CSS", "SEO"]),
    ("Festive Poster Series (10 Designs)", "Graphic Design", 5, 4000, "remote", "Thrissur", ["Canva", "Adobe Photoshop", "Logo Design"]),
    ("YouTube Documentary Color Grading & Cut", "Video Editing", 2, 6200, "remote", "Alappuzha", ["DaVinci Resolve", "Premiere Pro"]),
    ("Corporate Event Candid Photography", "Photography", 7, 8000, "onsite", "Ernakulam", ["Event Photography", "Lightroom"]),
    ("Email Newsletter Funnel Setup & Copy", "Digital Marketing", 6, 5200, "remote", "Kottayam", ["Email Marketing", "Copywriting", "SEO"]),
    ("Build Node.js Webhook Microservice", "Programming", 9, 10500, "remote", "Palakkad", ["Node.js", "REST APIs", "JavaScript"]),
    ("SaaS Dashboard Wireframe Audit", "UI/UX Design", 1, 7000, "remote", "Ernakulam", ["Wireframing", "Figma"]),
    ("Add Malayalam Subtitles to 12 Edu Videos", "Translation & Subtitling", 6, 4400, "remote", "Kottayam", ["Subtitling", "English-Malayalam Translation"]),
    ("Digitize Printed Farmer Registry", "Data Entry", 9, 3200, "onsite", "Palakkad", ["Google Sheets", "Microsoft Excel", "Data Cleaning"]),
    ("Community Management for Handloom Launch", "Social Media Management", 8, 4800, "remote", "Kannur", ["Community Management", "Instagram Growth"]),
    ("Campus Event Hosting & Stage Coordination", "Event Management", 6, 3600, "onsite", "Kottayam", ["Anchor / Hosting", "Event Coordination"]),
    ("Upgrade 4 Store Laptops to Linux & Backup", "Computer Hardware Support", 9, 3900, "onsite", "Palakkad", ["Windows & Linux", "PC Troubleshooting"]),
    ("React Admin Table & Chart Component Pack", "Web Development", 1, 9500, "remote", "Ernakulam", ["React.js", "JavaScript", "REST APIs"]),
    ("Brand Promo Video with Motion Graphics", "Video Editing", 4, 7200, "remote", "Thiruvananthapuram", ["After Effects", "Premiere Pro", "Reels Editing"]),
]

ASSESSMENT_BANK = [
    (
        "React.js",
        "React.js Fundamentals Verification",
        "Intermediate",
        [
            ("Which hook is used to manage local component state in a functional React component?", ["useEffect", "useState", "useRef", "useMemo"], 1, "useState returns a stateful value and a setter function."),
            ("What prop is required when rendering lists of elements in React to help reconciliation?", ["id", "index", "key", "ref"], 2, "Unique keys help React identify which items changed, were added, or removed."),
            ("Which hook runs side effects after render by default?", ["useEffect", "useCallback", "useContext", "useReducer"], 0, "useEffect executes side effects such as fetching data or subscriptions."),
            ("How do you pass data from a parent component to a child component?", ["Through state", "Through props", "Through refs", "Through localStorage"], 1, "Props are the standard read-only mechanism to pass data downward."),
        ],
    ),
    (
        "Python",
        "Python Core Skills Assessment",
        "Intermediate",
        [
            ("Which data type in Python is immutable?", ["list", "dict", "set", "tuple"], 3, "Tuples cannot be modified after creation."),
            ("What keyword defines a generator function in Python?", ["return", "yield", "async", "gen"], 1, "yield pauses execution and produces a lazy sequence of values."),
            ("What does len({1, 2, 2, 3}) return?", ["4", "3", "2", "Error"], 1, "Sets store unique elements only, so {1, 2, 3} has length 3."),
            ("Which built-in function creates a list of (index, value) pairs?", ["zip()", "map()", "enumerate()", "items()"], 2, "enumerate() pairs each element with its index."),
        ],
    ),
    (
        "Django",
        "Django & DRF Backend Assessment",
        "Intermediate",
        [
            ("Which file in a Django app defines database table structures?", ["views.py", "urls.py", "models.py", "admin.py"], 2, "models.py contains ORM model classes mapped to database tables."),
            ("Which command creates migration files after modifying models?", ["python manage.py migrate", "python manage.py makemigrations", "python manage.py syncdb", "python manage.py collectstatic"], 1, "makemigrations detects model changes and writes migration scripts."),
            ("What is the purpose of a DRF Serializer?", ["Render HTML templates", "Validate and convert model instances to/from JSON", "Run background cron jobs", "Manage static CSS files"], 1, "Serializers handle validation, deserialization, and JSON representation."),
            ("Which ORM method retrieves at most one object or raises DoesNotExist?", ["filter()", "all()", "get()", "values()"], 2, "get() fetches a single unique matching row."),
        ],
    ),
    (
        "Figma",
        "UI/UX & Figma Proficiency Test",
        "Beginner",
        [
            ("Which Figma feature helps keep spacing and alignment responsive inside frames?", ["Auto Layout", "Slice Tool", "Blend Mode", "Masking"], 0, "Auto Layout dynamically arranges items as content changes."),
            ("What are reusable UI elements such as buttons or navbars called in Figma?", ["Frames", "Components", "Styles", "Slices"], 1, "Components let you maintain a single source of truth across designs."),
            ("Which type of layout comes first in a typical UX process?", ["High-fidelity prototype", "Low-fidelity wireframe", "Production code", "Icon pack"], 1, "Low-fidelity wireframes quickly test structure and user flow."),
            ("What contrast guideline ensures readable body text for accessibility (WCAG AA)?", ["1.5:1", "2.0:1", "4.5:1", "10:1"], 2, "WCAG AA requires at least 4.5:1 contrast for normal body text."),
        ],
    ),
    (
        "SEO",
        "Digital Marketing & SEO Basics",
        "Beginner",
        [
            ("Which HTML tag is most critical for describing a page's primary topic to search engines?", ["<br>", "<title>", "<span>", "<script>"], 1, "The <title> tag appears in search results and strongly signals relevance."),
            ("What does CTR stand for in digital advertising?", ["Cost To Rank", "Click-Through Rate", "Content Tag Ratio", "Conversion Time Rate"], 1, "CTR measures clicks divided by impressions."),
            ("Which metric measures users leaving after viewing only one page?", ["Bounce Rate", "DAU", "CPC", "ROAS"], 0, "Bounce rate tracks single-page sessions without further interaction."),
            ("Which file instructs search engine crawlers which pages to crawl?", ["sitemap.xml", "robots.txt", "package.json", "manifest.json"], 1, "robots.txt provides crawling directives to bots."),
        ],
    ),
]


class Command(BaseCommand):
    help = "Seed realistic, clearly labelled demo data for SKILLBRIDGE development."

    def handle(self, *args, **options):
        demo_password = os.getenv("DEMO_USER_PASSWORD", "SkillBridgeDemo@2026")
        self.stdout.write("Seeding SKILLBRIDGE demo data...")

        # 1. Categories & Skills
        cat_map = {}
        skill_map = {}
        for cat_name, icon, desc, skill_names in CATEGORIES_AND_SKILLS:
            cat, _ = SkillCategory.objects.get_or_create(
                name=cat_name,
                defaults={"icon": icon, "description": desc, "is_active": True},
            )
            cat_map[cat_name] = cat
            for sname in skill_names:
                sk, _ = Skill.objects.get_or_create(
                    name=sname,
                    defaults={"category": cat, "is_approved": True, "is_custom": False},
                )
                skill_map[sname] = sk

        # One pending custom skill for admin moderation queue
        if not Skill.objects.filter(is_approved=False).exists():
            Skill.objects.create(
                name="Spline 3D",
                category=cat_map["UI/UX Design"],
                description="Interactive 3D web assets requested by a student.",
                is_approved=False,
                is_custom=True,
            )

        # 2. Assessments & Questions
        assessment_map = {}
        for skill_name, title, diff, questions in ASSESSMENT_BANK:
            sk = skill_map[skill_name]
            asmt, created = Assessment.objects.get_or_create(
                skill=sk,
                title=title,
                defaults={
                    "description": f"Timed multiple-choice test to earn a verified {skill_name} badge on SKILLBRIDGE.",
                    "pass_percentage": 75,
                    "duration_minutes": 10,
                    "difficulty": diff,
                    "is_active": True,
                },
            )
            if created:
                for idx, (qtext, opts, correct_idx, expl) in enumerate(questions, start=1):
                    AssessmentQuestion.objects.create(
                        assessment=asmt,
                        question_text=qtext,
                        options=opts,
                        correct_option_index=correct_idx,
                        explanation=expl,
                        points=1,
                        order=idx,
                    )
            assessment_map[skill_name] = asmt

        # 3. 20 Demo Students
        student_profiles = []
        for idx, (name, email, district, loc, edu, inst, headline, avail, sk_list) in enumerate(DEMO_STUDENTS):
            user, created = User.objects.get_or_create(
                email=email,
                defaults={
                    "username": email,
                    "full_name": name,
                    "role": User.Role.STUDENT,
                    "phone": f"+91 98470 {10000 + idx:05d}",
                    "is_demo": True,
                },
            )
            if created:
                user.set_password(demo_password)
                user.save()
            sp, _ = StudentProfile.objects.get_or_create(
                user=user,
                defaults={
                    "headline": headline,
                    "bio": f"[DEMO PROFILE] Final-year student based in {loc}, {district}, Kerala, passionate about delivering reliable micro-projects for local businesses.",
                    "education": edu,
                    "institution": inst,
                    "graduation_year": 2026,
                    "district": district,
                    "location": loc,
                    "state": "Kerala",
                    "availability": avail,
                    "work_preference": "any" if idx % 2 == 0 else "remote",
                    "expected_hourly_rate": Decimal(250 + (idx % 6) * 50),
                    "github_url": f"https://github.com/demo-{name.lower().replace(' ', '-')}",
                    "linkedin_url": f"https://linkedin.com/in/demo-{name.lower().replace(' ', '-')}",
                },
            )
            for s_idx, sname in enumerate(sk_list):
                sk = skill_map.get(sname)
                if not sk:
                    continue
                is_ver = s_idx == 0 and idx < 12
                StudentSkill.objects.get_or_create(
                    student=sp,
                    skill=sk,
                    defaults={
                        "proficiency": 4 if s_idx == 0 else (3 if s_idx < 3 else 2),
                        "years_experience": Decimal("1.5" if s_idx == 0 else "1.0"),
                        "is_verified": is_ver,
                        "verified_source": "assessment" if is_ver else "",
                        "verified_score": Decimal("87.50") if is_ver else None,
                        "verified_at": timezone.now() if is_ver else None,
                    },
                )
            student_profiles.append(sp)

        # Sample portfolios
        portfolio_data = [
            (0, "Kochi Local Eats Storefront", "Responsive React & Django ordering app for a local cafe demo.", ["React.js", "Django", "REST APIs", "Tailwind CSS"]),
            (0, "Campus Attendance API", "RESTful JWT-authenticated API for student attendance tracking.", ["Python", "Django", "SQL", "Git & GitHub"]),
            (1, "Malabar Stay Booking UI", "Interactive Figma prototype for a Kerala homestay booking app.", ["Figma", "Wireframing", "Prototyping"]),
            (2, "Monsoon Coffee Launch Reel", "High-energy 30-second product launch reel edited in Premiere Pro.", ["Premiere Pro", "After Effects", "Reels Editing"]),
            (3, "Kerala Spices SEO Guide", "Series of long-form articles ranking for organic cardamom queries.", ["SEO Writing", "Blog Writing", "Copywriting"]),
            (4, "SME Sales Analytics Script", "Automated Python script cleaning CSV sales data into Excel charts.", ["Python", "Microsoft Excel", "Data Cleaning"]),
            (5, "FitClub Festive Ads Campaign", "Simulated Meta Ads funnel strategy for local gym sign-ups.", ["Meta Ads", "Instagram Growth", "Canva"]),
            (6, "QuickRoute Flutter UI", "Cross-platform delivery tracking interface built with Flutter.", ["Flutter", "React Native", "JavaScript"]),
            (7, "Heritage Loom Brand Kit", "Vector logo, color system, and packaging mockups.", ["Logo Design", "Adobe Illustrator", "Adobe Photoshop"]),
            (10, "Travancore Tours WordPress Site", "SEO-ready WordPress site for a boutique travel operator.", ["WordPress", "HTML/CSS", "SEO"]),
        ]
        for s_idx, title, desc, techs in portfolio_data:
            sp = student_profiles[s_idx]
            p, created = Portfolio.objects.get_or_create(
                student=sp,
                title=title,
                defaults={
                    "description": f"[DEMO PORTFOLIO] {desc}",
                    "technologies": techs,
                    "project_url": "https://example.com/demo-project",
                    "github_url": sp.github_url,
                    "is_public": True,
                    "is_featured": s_idx < 4,
                },
            )
            if created:
                for t in techs:
                    if t in skill_map:
                        p.skills.add(skill_map[t])

        # Sample certificates (mix of pending & verified)
        if not Certificate.objects.exists():
            Certificate.objects.create(
                student=student_profiles[0],
                skill=skill_map["React.js"],
                title="Meta Front-End Developer Certificate [DEMO]",
                issuer="Coursera (Demo Record)",
                issue_date=date.today() - timedelta(days=90),
                verification_status="approved",
                verified_at=timezone.now(),
            )
            Certificate.objects.create(
                student=student_profiles[1],
                skill=skill_map["Figma"],
                title="Google UX Design Foundations [DEMO]",
                issuer="Coursera (Demo Record)",
                issue_date=date.today() - timedelta(days=45),
                verification_status="pending",
            )
            Certificate.objects.create(
                student=student_profiles[4],
                skill=skill_map["Python"],
                title="Python Programming Specialization [DEMO]",
                issuer="NPTEL (Demo Record)",
                issue_date=date.today() - timedelta(days=30),
                verification_status="pending",
            )

        # Sample assessment results
        if not AssessmentResult.objects.exists():
            for s_idx, sk_name in [(0, "React.js"), (0, "Django"), (4, "Python"), (1, "Figma")]:
                asmt = assessment_map[sk_name]
                AssessmentResult.objects.create(
                    student=student_profiles[s_idx],
                    assessment=asmt,
                    score=4,
                    total_points=4,
                    percentage=Decimal("100.00"),
                    passed=True,
                    answers={},
                )

        # 4. 10 Demo Businesses
        business_profiles = []
        for idx, (cname, email, district, loc, industry, desc) in enumerate(DEMO_BUSINESSES):
            user, created = User.objects.get_or_create(
                email=email,
                defaults={
                    "username": email,
                    "full_name": cname.replace(" [DEMO]", " Team"),
                    "role": User.Role.BUSINESS,
                    "phone": f"+91 94470 {20000 + idx:05d}",
                    "is_demo": True,
                },
            )
            if created:
                user.set_password(demo_password)
                user.save()
            bp, _ = BusinessProfile.objects.get_or_create(
                user=user,
                defaults={
                    "company_name": cname,
                    "industry": industry,
                    "description": f"[DEMO BUSINESS] {desc}",
                    "district": district,
                    "location": loc,
                    "state": "Kerala",
                    "contact_email": email,
                    "contact_phone": user.phone,
                    "website_url": "https://example.com",
                    "team_size": "1-10" if idx % 2 == 0 else "11-50",
                    "is_verified": idx < 7,
                },
            )
            business_profiles.append(bp)

        # 5. 30 Demo Jobs
        jobs_list = []
        for idx, (title, cat_name, b_idx, budget, mode, district, req_skills) in enumerate(JOB_TEMPLATES):
            bp = business_profiles[b_idx]
            job_status = "completed" if idx in (28, 29) else ("in_progress" if idx == 27 else "open")
            job, created = Job.objects.get_or_create(
                business=bp,
                title=title,
                defaults={
                    "category": cat_map[cat_name],
                    "description": (
                        f"[DEMO LISTING] {bp.company_name} is looking for a skilled student or young freelancer "
                        f"to deliver '{title}'. Clear brief, collaborative feedback, and prompt payment upon milestone completion."
                    ),
                    "deliverables": "Source/working files, brief walkthrough, and one round of revisions.",
                    "budget": Decimal(budget),
                    "budget_type": "fixed",
                    "location": district,
                    "district": district,
                    "state": "Kerala",
                    "work_mode": mode,
                    "duration_estimate": "1-2 weeks" if budget < 8000 else "2-3 weeks",
                    "deadline": date.today() + timedelta(days=10 + (idx % 25)),
                    "status": job_status,
                    "is_featured": idx < 6,
                    "is_demo": True,
                },
            )
            if created:
                for r_idx, sname in enumerate(req_skills):
                    if sname in skill_map:
                        JobRequirement.objects.create(
                            job=job,
                            skill=skill_map[sname],
                            required_proficiency=3 if r_idx == 0 else 2,
                            is_mandatory=(r_idx == 0),
                        )
            jobs_list.append(job)

        # 6. Sample Applications
        app_pairs = [
            (0, 0, "shortlisted"),
            (1, 0, "accepted"),
            (0, 6, "pending"),
            (2, 7, "shortlisted"),
            (3, 2, "under_review"),
            (4, 12, "pending"),
            (5, 3, "shortlisted"),
            (6, 4, "pending"),
            (7, 5, "accepted"),
            (9, 1, "shortlisted"),
            (9, 17, "pending"),
            (10, 11, "pending"),
            (11, 8, "accepted"),
            (28, 0, "completed"),
            (29, 2, "completed"),
        ]
        for j_idx, s_idx, app_status in app_pairs:
            job = jobs_list[j_idx]
            sp = student_profiles[s_idx]
            if Application.objects.filter(job=job, student=sp).exists():
                continue
            match = compute_match(sp, job)
            Application.objects.create(
                job=job,
                student=sp,
                cover_letter=f"Hi {job.business.company_name}, I have strong experience in {', '.join(match['matching_skills']) or 'related skills'} and would love to deliver this project.",
                proposed_budget=job.budget,
                estimated_days=7,
                status=app_status,
                match_score=Decimal(str(match["match_score"])),
                completed_at=timezone.now() if app_status == "completed" else None,
            )

        # 7. Sample Reviews (only for completed jobs!)
        if not Review.objects.exists():
            for j_idx, s_idx, rating, comment in [
                (28, 0, 5, "[DEMO REVIEW] Delivered clean React components ahead of schedule with great communication."),
                (29, 2, 5, "[DEMO REVIEW] Energetic promo video edits that matched our brand style perfectly."),
            ]:
                job = jobs_list[j_idx]
                sp = student_profiles[s_idx]
                app = Application.objects.filter(job=job, student=sp).first()
                Review.objects.create(
                    job=job,
                    application=app,
                    reviewer=job.business.user,
                    reviewee=sp.user,
                    rating=rating,
                    comment=comment,
                )

        # 8. Sample Notifications
        if not Notification.objects.exists():
            Notification.objects.create(
                user=student_profiles[0].user,
                title="New High-Match Job Found (90%+)",
                message="You strongly match 'Build Responsive Landing Page in React' by Malabar Roast Co. [DEMO].",
                notification_type="job_recommendation",
                link="/student/recommended",
            )
            Notification.objects.create(
                user=student_profiles[0].user,
                title="You've Been Shortlisted!",
                message="Your application for 'Build Responsive Landing Page in React' was shortlisted.",
                notification_type="application_shortlisted",
                link="/student/applications",
            )
            Notification.objects.create(
                user=business_profiles[0].user,
                title="New Job Applicant",
                message="Arjun Nair applied to 'Build Responsive Landing Page in React'.",
                notification_type="application_submitted",
                link="/business/applicants",
            )

        # 9. Sample Report for admin queue
        if not Report.objects.exists():
            Report.objects.create(
                reporter=student_profiles[3].user,
                target_type="job",
                target_id=jobs_list[6].id,
                reason="Clarification on deliverables [DEMO]",
                details="Demo moderation item showing how admins review flagged listings.",
                status="open",
            )

        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded {SkillCategory.objects.count()} categories, {Skill.objects.count()} skills, "
                f"{StudentProfile.objects.count()} students, {BusinessProfile.objects.count()} businesses, "
                f"{Job.objects.count()} jobs, {Application.objects.count()} applications."
            )
        )
