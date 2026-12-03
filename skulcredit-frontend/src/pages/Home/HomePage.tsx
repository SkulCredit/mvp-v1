import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../components/Icon";
import { PublicNav, PublicFooter } from "../../components/layout";

type ActiveView = "home" | "schools" | "company";
type WaitlistType = "parent" | "school";
type WaitlistStatus = "loading" | "success" | "error" | null;

const FAQ_ITEMS = [
  {
    q: "Who can become a SkulCredit Partner School?",
    a: "Any accredited primary, secondary, or tertiary institution can apply to join our partner network. Your school must be officially registered and approved by the appropriate education board in Nigeria.",
  },
  {
    q: "What information do I need to provide as a parent?",
    a: "You'll need basic identification (BVN/NIN), proof of employment or stable income, the student's details, and the school's official fee invoice or admission letter.",
  },
  {
    q: "How long does the approval process take?",
    a: "Our automated system processes most applications within 15 minutes. Final disbursement to the school's account is guaranteed within 24 to 48 hours of your acceptance of the loan terms.",
  },
  {
    q: "What is the interest rate?",
    a: "There is no interest rate, but a service charge as low as 10% one-off payment depending on the tiering system.",
  },
  {
    q: "What is the tiering system?",
    a: "The tiering system is a ranking placement for schools in order to arrive at the appropriate service charge.",
  },
  {
    q: "What is the Service charge?",
    a: "This is a one-off payment made upon approval before the tuition fee is disbursed to the schools accordingly.",
  },
  {
    q: "Can I pay off my loan early?",
    a: "Yes! You can liquidate or pay off your outstanding balance at any time before the end of your tenure. We do not charge any early repayment penalties.",
  },
  {
    q: "If I can not find my child's school in the list, what do I do?",
    a: "Click on 'Can't find school' on the school options and add your school's details. Our team will reach out to onboard them—onboarding timelines depend on the school's management response.",
  },
  {
    q: "Are all schools partnered with SkulCredit?",
    a: "We have partner schools and Non-Registered schools which can be upgraded to partner schools.",
  },
];

const REASONS = [
  {
    num: "01",
    color: "indigo",
    title: "Flexible installments",
    desc: "Avoid paying full school fees at once. Split large term payments into manageable installments.",
  },
  {
    num: "02",
    color: "emerald",
    title: "Uninterrupted education",
    desc: "Keep your child's education uninterrupted with on-time fee payments every school term.",
  },
  {
    num: "03",
    color: "rose",
    title: "Full upfront payment",
    desc: "Schools receive 100% payment upfront, giving parents immediate peace of mind.",
  },
  {
    num: "04",
    color: "amber",
    title: "Cash-flow friendly",
    desc: "Repayment plans are structured around real household cash flow, not rigid deadlines.",
  },
  {
    num: "05",
    color: "cyan",
    title: "Fast digital application",
    desc: "Apply quickly online with a simple digital process designed to save parents time.",
  },
  {
    num: "06",
    color: "violet",
    title: "Less pressure",
    desc: "Reduce the financial pressure that usually comes with every new school term.",
  },
  {
    num: "07",
    color: "teal",
    title: "Built for Nigerian parents",
    desc: "Built specifically for Nigerian families and the realities of school fee payment cycles.",
  },
  {
    num: "08",
    color: "orange",
    title: "Trusted payment systems",
    desc: "Powered by secure payment infrastructure including Paystack, Remita, and Flutterwave.",
  },
  {
    num: "09",
    color: "pink",
    title: "Recurring support",
    desc: "A smarter way to manage recurring school expenses term after term.",
  },
  {
    num: "10",
    color: "slate",
    title: "More breathing room",
    desc: "Gain breathing room for your household while keeping your child's education on track.",
  },
];

const SCHOOL_ELIGIBILITY = [
  "Your school is a registered and accredited educational institution recognized by relevant authorities.",
  "You can provide valid business registration documents (CAC certificate, tax identification, etc.).",
  "You are willing to submit school and management details for verification and background checks.",
  "You have a designated finance or admin representative to manage loan requests and approvals.",
  "You agree to verify student tuition details and payment records accurately when requested.",
  "You consent to Skulcredit's due diligence process, including background and compliance verification.",
  "You will maintain an active dashboard account to track, approve, or confirm parent/student loan applications.",
];

const HomePage: React.FC = () => {
  const [activeView, setActiveView] = useState<ActiveView>("home");
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [waitlistType, setWaitlistType] = useState<WaitlistType>("parent");
  const [waitlistStatus, setWaitlistStatus] = useState<WaitlistStatus>(null);
  const [borrowAmount, setBorrowAmount] = useState<number>(710000);
  const [repaymentMonths, setRepaymentMonths] = useState<number>(3);

  /* Intersection-observer for scroll-reveal */
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add("active");
        }),
      { threshold: 0.1 },
    );
    const els = document.querySelectorAll(
      ".reveal, .reveal-left, .reveal-right, .reveal-scale",
    );
    els.forEach((el) => observer.observe(el));
    return () => els.forEach((el) => observer.unobserve(el));
  }, [activeView]);

  const handleSetView = (view: ActiveView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToSection = (id: string) => {
    setActiveView("home");
    setTimeout(
      () => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }),
      50,
    );
  };

  const handleWaitlistSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setWaitlistStatus("loading");
    const form = e.currentTarget;
    try {
      const res = await fetch(form.action, {
        method: form.method,
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        setWaitlistStatus("success");
        form.reset();
      } else setWaitlistStatus("error");
    } catch {
      setWaitlistStatus("error");
    }
  };

  return (
    <>
      <PublicNav
        activeView={activeView}
        onSetView={handleSetView}
        onScrollTo={scrollToSection}
      />
      <main className="pb-0">
        <div className={activeView === "home" ? "block" : "hidden"}>
          {/* Hero */}
          <section className="relative pt-24 pb-12 sm:pt-32 sm:pb-20 lg:pt-40 lg:pb-32 overflow-hidden">
            <div className="absolute inset-0 bg-grid-pattern opacity-[0.6] pointer-events-none" />
            <div className="absolute top-20 left-10 w-64 sm:w-96 h-64 sm:h-96 bg-rose-200/40 rounded-full blur-[120px] animate-pulse-slow" />
            <div className="absolute bottom-20 right-10 w-64 sm:w-96 h-64 sm:h-96 bg-indigo-100/50 rounded-full blur-[120px] animate-pulse-slow delay-1000" />

            <div className="container mx-auto px-4 md:px-6 max-w-7xl relative z-10">
              <div className="text-center max-w-4xl mx-auto mb-8 sm:mb-12 space-y-4 sm:space-y-6">
                <h1
                  className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-extrabold text-slate-900 tracking-tight leading-[1.08] animate-fade-in-up opacity-0"
                  style={{ animationDelay: "0.1s" }}
                >
                  Education First, <br />
                  <span className="text-[#881337]">Payment Made Easy.</span>
                </h1>
                <p
                  className="text-base sm:text-lg md:text-xl text-slate-500 max-w-2xl mx-auto animate-fade-in-up opacity-0 px-2"
                  style={{ animationDelay: "0.3s" }}
                >
                  SkulCredit helps parents cover school fees instantly. We pay
                  your school directly while you repay in simple, flexible
                  installments without the usual financial stress.
                </p>
              </div>

              {/* Calculator card */}
              <div
                className="max-w-4xl mx-auto animate-fade-in-up opacity-0 relative"
                style={{ animationDelay: "0.5s" }}
              >
                <div className="relative z-10 bg-white/80 backdrop-blur-md rounded-3xl sm:rounded-[3rem] p-2 sm:p-4 border border-white shadow-calculator">
                  <div className="bg-white rounded-2xl sm:rounded-[2.5rem] p-5 sm:p-8 md:p-14 border border-slate-100 relative overflow-hidden">
                    <div className="grid lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-16 items-start">
                      <div className="space-y-8 sm:space-y-12">
                        <div>
                          <div className="flex justify-between items-end mb-4 sm:mb-6">
                            <label className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest">
                              I want to borrow
                            </label>
                            <div className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tighter">
                              ₦ {borrowAmount.toLocaleString()}
                            </div>
                          </div>
                          <div className="py-2">
                            <input
                              type="range"
                              min="50000"
                              max="1000000"
                              step="10000"
                              value={borrowAmount}
                              onChange={(e) => setBorrowAmount(Number(e.target.value))}
                              className="range-slider relative z-20 w-full"
                            />
                          </div>
                          <div className="flex justify-between text-xs text-slate-400 font-bold mt-2 sm:mt-3">
                            <span>₦50k</span>
                            <span>₦1M+</span>
                          </div>
                        </div>
                        <div>
                          <label className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 sm:mb-4 block">
                            Repayment Period
                          </label>
                          <div className="flex gap-3 sm:gap-4">
                            <button
                              type="button"
                              onClick={() => setRepaymentMonths(3)}
                              className={`flex-1 py-3 sm:py-4 rounded-xl sm:rounded-2xl border font-bold text-xs sm:text-sm transition-all ${
                                repaymentMonths === 3
                                  ? "border-rose-600 bg-rose-50 text-rose-900 shadow-sm"
                                  : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
                              }`}
                            >
                              3 Months
                            </button>
                            <button
                              type="button"
                              onClick={() => setRepaymentMonths(4)}
                              className={`flex-1 py-3 sm:py-4 rounded-xl sm:rounded-2xl border font-bold text-xs sm:text-sm transition-all ${
                                repaymentMonths === 4
                                  ? "border-rose-600 bg-rose-50 text-rose-900 shadow-sm"
                                  : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
                              }`}
                            >
                              4 Months
                            </button>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col justify-between h-full space-y-6 sm:space-y-8 lg:pl-10 lg:border-l lg:border-slate-100">
                        <div className="space-y-1.5 sm:space-y-2 text-center lg:text-left mt-2 sm:mt-4">
                          <p className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest">
                            Monthly Repayment
                          </p>
                          <h3 className="text-4xl sm:text-6xl font-black text-rose-900 tracking-tighter leading-none">
                            ₦ {Math.round(borrowAmount / repaymentMonths).toLocaleString()}
                          </h3>
                          <div className="pt-2 sm:pt-3">
                            <div className="inline-block text-[11px] sm:text-xs font-bold text-rose-600 bg-rose-50 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl border border-rose-100 animate-pulse-slow">
                              Service Charge: ₦ {Math.round(borrowAmount * 0.20).toLocaleString()} (One-off payment)
                            </div>
                          </div>
                        </div>
                        <div className="space-y-3 sm:space-y-4 w-full">
                          <Link
                            to="/auth"
                            className="w-full py-3.5 sm:py-5 bg-rose-900 text-white rounded-xl sm:rounded-2xl font-bold text-base sm:text-lg hover:bg-rose-800 shadow-xl shadow-rose-900/20 transition-colors flex items-center justify-center gap-2 group"
                          >
                            Get this Plan{" "}
                            <Icon
                              name="arrow-right"
                              className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform"
                            />
                          </Link>
                          <p className="text-center text-[11px] sm:text-xs text-slate-400 font-medium">
                            No hidden fees. Instant approval.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Partners strip */}
              <div className="mt-16 sm:mt-32 pt-8 sm:pt-10 border-t border-slate-200/50 reveal delay-500 max-w-4xl mx-auto">
                <p className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest text-center mb-6 sm:mb-8">
                  Our Trusted Partners
                </p>
                <div className="flex flex-wrap justify-center items-center gap-6 sm:gap-10 md:gap-16 opacity-60 sm:opacity-40 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-700">
                  <img src="partners/remita.png" alt="Remita" className="h-8 w-auto object-contain" />
                  <img src="partners/paystack.png" alt="Paystack" className="h-8 w-auto object-contain" />
                  <img src="partners/goxi.png" alt="Goxi Microinsurance" className="h-12 w-auto object-contain" />
                  <img src="partners/kimba.png" alt="Kimba" className="h-12 w-auto object-contain" />
                  <img src="partners/lendsqr.png" alt="Lendsqr" className="h-12 w-auto object-contain" />
                  <img src="partners/alat.png" alt="ALAT" className="h-12 w-auto object-contain" />
                  <img src="partners/ufmb.png" alt="UFMB" className="h-12 w-auto object-contain" />
                  <img src="partners/debtrecuva.png" alt="DebtRecuva" className="h-12 w-auto object-contain invert" />
                  <img src="partners/flutter.png" alt="Flutterwave" className="h-8 w-auto object-contain" />
                  <img src="partners/crc.png" alt="CRC Credit Bureau" className="h-8 w-auto object-contain" />
                  <img src="partners/prefect.png" alt="Dr Prefect" className="h-14 w-auto object-contain" />
                  <svg width="110" height="20" viewBox="0 0 110 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M53.4268 2.00135C52.1772 1.98075 50.9594 2.39619 49.9828 3.17624C48.9531 4.02837 48.2391 5.20141 47.9552 6.5075C47.7405 3.5034 46.292 2.00135 43.6099 2.00135C42.4037 1.97343 41.2275 2.37891 40.2947 3.14418C39.3371 3.96386 38.6804 5.07956 38.4284 6.3146V6.08916C38.4392 5.20487 38.3079 4.32457 38.0397 3.48188C37.9492 3.10472 37.8198 2.73799 37.6534 2.38762H34.4023V17.9978H38.4926V9.56373C38.5139 8.14751 38.8357 7.05313 39.458 6.28057C39.761 5.90126 40.1491 5.59868 40.5909 5.39735C41.0326 5.19602 41.5156 5.1016 42.0007 5.12175C42.816 5.12142 43.39 5.31998 43.7226 5.71743C44.0553 6.11492 44.2217 6.77477 44.2216 7.69698V17.9978H48.3095V9.56618C48.3308 8.14997 48.6473 7.05558 49.2589 6.28303C49.5629 5.90079 49.9535 5.59636 50.3984 5.39486C50.8433 5.19336 51.3298 5.10057 51.8176 5.12416C52.6329 5.12382 53.2069 5.3224 53.5396 5.71989C53.8722 6.11733 54.0386 6.77716 54.0386 7.69939V18.0002H58.1264V7.50503C58.1277 5.68098 57.7092 4.30768 56.8708 3.38516C56.0325 2.46262 54.8845 2.00135 53.4268 2.00135Z"
                      fill="currentColor"
                    ></path>
                    <path
                      d="M67.9185 2.00781C65.6012 2.00651 63.7183 2.71914 62.27 4.14569C60.8218 5.5723 60.0976 7.50891 60.0977 9.9555V10.0196C60.0992 12.7662 60.8509 14.8422 62.3527 16.2478C63.8948 17.6061 65.8793 18.3556 67.9343 18.3561C69.9894 18.3565 71.9742 17.6078 73.5169 16.2502C75.019 14.845 75.77 12.7583 75.77 9.98998V9.92586C75.7713 7.47955 75.0425 5.5483 73.5835 4.13212C72.1245 2.7159 70.2362 2.0078 67.9185 2.00781ZM71.622 10.4696C71.6216 13.9456 70.3878 15.6836 67.9205 15.6836V15.6846C65.4729 15.6846 64.2499 13.9466 64.2515 10.4705V9.31168C64.2518 7.85272 64.579 6.72627 65.233 5.93234C65.5582 5.53934 65.9702 5.22721 66.4366 5.02055C66.9029 4.81389 67.4109 4.71834 67.9205 4.74142C68.4324 4.71884 68.9426 4.81454 69.4115 5.02108C69.8805 5.22761 70.2955 5.53944 70.6244 5.93234C71.2895 6.72755 71.622 7.854 71.622 9.31168V10.4696Z"
                      fill="currentColor"
                    ></path>
                    <path
                      d="M87.336 2.0029C86.0438 1.96088 84.7784 2.37703 83.7633 3.17779C82.7733 4.00221 82.1018 5.14607 81.8645 6.41233V6.09071C81.8768 5.2065 81.7464 4.32609 81.4782 3.48343C81.3869 3.10618 81.2567 2.73945 81.0895 2.38917H77.834V17.9994H81.9276V9.56773C81.9273 8.17289 82.276 7.08385 82.9737 6.3006C83.3125 5.91619 83.7322 5.6115 84.2026 5.40837C84.6731 5.20525 85.1826 5.10872 85.6947 5.12572C87.4326 5.12572 88.3015 5.98413 88.3015 7.70095V18.0018H92.3572V7.50658C92.3579 5.68252 91.918 4.30923 91.0375 3.3867C90.1571 2.46417 88.9233 2.0029 87.336 2.0029Z"
                      fill="currentColor"
                    ></path>
                    <path
                      d="M107.81 4.13211C106.351 2.7159 104.463 2.0078 102.146 2.00781C99.8279 2.00651 97.9449 2.71914 96.4966 4.14569C95.0483 5.5723 94.3242 7.50891 94.3242 9.9555V10.0196C94.3242 12.7662 95.0752 14.8422 96.5773 16.2478C98.1203 17.6065 100.106 18.3561 102.162 18.3561C104.218 18.3561 106.203 17.6065 107.746 16.2478C109.248 14.8426 109.999 12.7558 109.999 9.98757V9.92345C109.999 7.47873 109.269 5.54828 107.81 4.13211ZM105.847 10.4696C105.847 13.9456 104.613 15.6836 102.146 15.6836V15.6846C99.6993 15.6846 98.4761 13.9466 98.4762 10.4705V9.31168C98.4771 7.85272 98.8044 6.72627 99.4581 5.93234C99.7833 5.53929 100.195 5.22712 100.662 5.02046C101.128 4.81379 101.636 4.71827 102.146 4.74142C102.657 4.71895 103.168 4.81469 103.636 5.02123C104.105 5.22776 104.52 5.53952 104.849 5.93234C105.514 6.72755 105.847 7.854 105.847 9.31168L105.847 10.4696Z"
                      fill="currentColor"
                    ></path>
                    <path
                      d="M20.4218 2.11275C20.3371 2.05103 20.237 2.01398 20.1325 2.00568C20.0281 1.99739 19.9234 2.0182 19.83 2.06578C19.7366 2.11337 19.6583 2.18589 19.6036 2.27529C19.5489 2.36469 19.5201 2.46749 19.5202 2.57229V8.61013L10.6617 2.11275C10.577 2.05103 10.4769 2.01398 10.3724 2.00568C10.2679 1.99739 10.1632 2.0182 10.0698 2.06578C9.97648 2.11337 9.89812 2.18589 9.84344 2.27529C9.78876 2.36469 9.75992 2.46749 9.76009 2.57229V8.61013L0.901606 2.11275C0.816912 2.05103 0.716781 2.01398 0.612313 2.00568C0.507844 1.99739 0.403121 2.0182 0.309753 2.06579C0.216385 2.11337 0.138019 2.18589 0.083345 2.27529C0.0286706 2.3647 -0.000176869 2.4675 8.15902e-07 2.57229V11.1036C0.000327031 11.1928 0.0216424 11.2808 0.0622254 11.3603C0.102809 11.4398 0.161522 11.5087 0.233623 11.5613L9.34648 18.2453C9.43117 18.307 9.5313 18.344 9.63577 18.3523C9.74024 18.3606 9.84496 18.3398 9.93833 18.2922C10.0317 18.2446 10.1101 18.1721 10.1647 18.0827C10.2194 17.9933 10.2483 17.8905 10.2481 17.7857V11.7479L19.1066 18.2453C19.1913 18.307 19.2914 18.3441 19.3958 18.3524C19.5003 18.3607 19.605 18.3399 19.6984 18.2923C19.7917 18.2447 19.8701 18.1722 19.9247 18.0828C19.9793 17.9933 20.0081 17.8905 20.0078 17.7857V11.7476L28.8682 18.2453C28.9528 18.307 29.0529 18.3441 29.1574 18.3524C29.2618 18.3607 29.3666 18.3399 29.4599 18.2923C29.5533 18.2447 29.6316 18.1722 29.6862 18.0828C29.7408 17.9933 29.7696 17.8905 29.7694 17.7857V9.25555C29.769 9.16601 29.7476 9.07781 29.7068 8.9981C29.6661 8.91839 29.6071 8.8494 29.5347 8.79673L20.4218 2.11275Z"
                      fill="currentColor"
                    ></path>
                  </svg>
                </div>
              </div>
            </div>
          </section>

          {/* Feature cards */}
          <section className="py-14 sm:py-24 bg-white relative z-20 border-t border-slate-100">
            <div className="container mx-auto px-4 md:px-6 max-w-7xl">
              <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-16 reveal">
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 mb-3 sm:mb-4">
                  Everything you need to manage education costs.
                </h2>
                <p className="text-sm sm:text-base text-slate-500">
                  We designed SkulCredit with parents and schools in mind.
                  Simple, transparent, and incredibly fast.
                </p>
              </div>
              <div className="grid md:grid-cols-3 gap-5 sm:gap-8">
                {[
                  {
                    icon: "clock",
                    title: "Quick Application",
                    desc: "Complete your application in just 5 simple steps. Our automated system ensures you get approved within 48 hours without rigorous paperwork.",
                  },
                  {
                    icon: "wallet",
                    title: "Flexible Repayment",
                    desc: "Choose a payment plan that works for your budget. Spread repayment within a term at a one-off service charge.",
                  },
                  {
                    icon: "shield-check",
                    title: "Verified Schools",
                    desc: "All partner schools are vetted and accredited. Funds are remitted directly to the school's official account to ensure total security and trust.",
                  },
                ].map((f, i) => (
                  <div
                    key={i}
                    className={`bg-slate-50 p-6 sm:p-10 rounded-3xl sm:rounded-[2.5rem] hover:bg-white hover:shadow-card transition-all duration-500 group border border-transparent hover:border-slate-100 reveal delay-${(i + 1) * 100} hover:-translate-y-2 flex flex-col justify-between`}
                  >
                    <div>
                      <div className="w-12 h-12 sm:w-16 sm:h-16 bg-rose-100 rounded-xl sm:rounded-2xl flex items-center justify-center text-rose-900 mb-4 sm:mb-6 group-hover:scale-110 group-hover:bg-rose-900 group-hover:text-white transition-all duration-500">
                        <Icon name={f.icon} className="w-6 h-6 sm:w-8 sm:h-8" />
                      </div>
                      <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mb-2 sm:mb-3">
                        {f.title}
                      </h3>
                      <p className="text-sm sm:text-base text-slate-500 leading-relaxed font-medium">
                        {f.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* How it works – parents */}
          <section
            id="how-it-works"
            className="py-16 sm:py-32 bg-[#F8FAFC] relative overflow-visible"
          >
            <div
              id="parent-section"
              className="container mx-auto px-4 md:px-6 max-w-7xl relative z-10"
            >
              <div className="grid lg:grid-cols-12 gap-10 sm:gap-16 items-start">
                <div className="lg:col-span-5 lg:sticky lg:top-40 reveal-left">
                  <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-rose-100/80 text-rose-900 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-5 sm:mb-8 border border-rose-200/50">
                    <Icon name="zap" className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> The Process
                  </div>
                  <h2 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-slate-900 mb-4 sm:mb-6 tracking-tight leading-[1.1]">
                    How It Works for <br />
                    <span className="text-rose-900">Parents</span>
                  </h2>
                  <p className="text-slate-500 text-sm sm:text-lg mb-6 sm:mb-10 max-w-md">
                    Simple steps to get your child's tuition covered without the
                    stress.
                  </p>
                  <Link
                    to="/auth"
                    className="px-7 sm:px-10 py-3 sm:py-4 bg-rose-900 text-white rounded-full text-sm sm:text-base font-bold shadow-xl shadow-rose-900/20 hover:bg-rose-800 transition-colors inline-flex items-center gap-2 sm:gap-3"
                  >
                    Start Application{" "}
                    <Icon name="arrow-right" className="w-4 h-4 sm:w-5 sm:h-5" />
                  </Link>
                </div>

                <div className="lg:col-span-7 relative pb-6 sm:pb-[10vh]">
                  {[
                    {
                      num: "01",
                      title: "Create Your Profile",
                      desc: "Sign up using your verified email address or phone number. Our secure platform ensures your personal data remains heavily encrypted and protected from day one.",
                    },
                    {
                      num: "02",
                      title: "Submit Application",
                      desc: "Provide basic details about the student, select the verified partner school, and input the required tuition amount. The 5-step form takes less than 3 minutes to complete.",
                    },
                    {
                      num: "03",
                      title: "Instant Approval",
                      desc: "Our automated credit system instantly reviews your profile. Once approved, you simply accept the terms and select your preferred repayment structure within the term.",
                    },
                  ].map((step, i) => (
                    <div
                      key={i}
                      className={`lg:sticky lg:top-${32 + i * 8} bg-white p-6 sm:p-8 md:p-12 rounded-3xl sm:rounded-[2.5rem] border border-slate-100 mb-5 sm:mb-[20vh] z-${10 + i * 10} reveal-right delay-${i * 100} group`}
                    >
                      <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 md:gap-8 items-start">
                        <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-slate-50 flex items-center justify-center flex-shrink-0 group-hover:bg-rose-50 transition-colors border border-slate-100 group-hover:border-rose-100">
                          <span className="text-xl sm:text-2xl font-black text-slate-300 group-hover:text-rose-900 transition-colors">
                            {step.num}
                          </span>
                        </div>
                        <div>
                          <h3 className="text-lg sm:text-2xl font-bold text-slate-900 mb-2 sm:mb-4">
                            {step.title}
                          </h3>
                          <p className="text-slate-500 text-sm sm:text-lg leading-relaxed">
                            {step.desc}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                  <div className="lg:sticky lg:top-56 bg-rose-900 text-white p-6 sm:p-8 md:p-12 rounded-3xl sm:rounded-[2.5rem] shadow-[0_-20px_50px_-12px_rgba(136,19,55,0.4)] border border-rose-800 mb-6 z-40 reveal-right delay-300 group">
                    <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 md:gap-8 items-start">
                      <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-rose-800/80 flex items-center justify-center flex-shrink-0 border border-rose-700/50">
                        <span className="text-xl sm:text-2xl font-black text-white">
                          04
                        </span>
                      </div>
                      <div>
                        <h3 className="text-lg sm:text-2xl font-bold text-white mb-2 sm:mb-4">
                          Tuition is Paid!
                        </h3>
                        <p className="text-rose-200 text-sm sm:text-lg leading-relaxed">
                          Sit back and relax. We immediately disburse the total
                          funds directly to the school's bank account, and the
                          student's receipt is generated instantly.
                        </p>
                        <Link to="/parent/dashboard">
                          <button className="mt-5 sm:mt-8 px-5 sm:px-6 py-2.5 sm:py-3 bg-white text-rose-900 rounded-full font-bold text-xs sm:text-sm hover:scale-105 transition-transform shadow-lg">
                            View Dashboard Example
                          </button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Why Choose SkulCredit */}
          <section
            id="about"
            className="py-16 sm:py-24 md:py-32 bg-rose-900 text-white relative overflow-hidden"
          >
            <div className="container mx-auto px-4 md:px-6 max-w-7xl relative z-10">
              <div className="grid lg:grid-cols-2 gap-12 sm:gap-20 items-center">
                <div className="space-y-8 sm:space-y-12">
                  <div className="reveal-left">
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold mb-4 sm:mb-6 tracking-tight">
                      Why Choose SkulCredit?
                    </h2>
                    <p className="text-rose-100 text-sm sm:text-lg max-w-lg leading-relaxed">
                      Your trusted financial partner for education. We exist to
                      ensure that no child's learning is interrupted due to
                      temporary cash flow challenges.
                    </p>
                  </div>
                  <div className="space-y-5 sm:space-y-6">
                    {[
                      {
                        title: "Trusted by Schools",
                        sub: "Direct partnerships ensure safe, undisputed payments.",
                      },
                      {
                        title: "Flexible Repayment",
                        sub: "Spread repayment within a term at a one-off service charge.",
                      },
                      {
                        title: "Secure Verification",
                        sub: "Bank-level encryption and fast BVN/NIN checks.",
                      },
                    ].map((item, i) => (
                      <div
                        key={i}
                        className={`flex gap-3 sm:gap-4 items-start reveal-left delay-${(i + 1) * 100} hover:translate-x-2 transition-transform`}
                      >
                        <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Icon
                            name="check"
                            className="w-3.5 h-3.5 text-rose-900 stroke-[3]"
                          />
                        </div>
                        <div>
                          <h4 className="font-bold text-base sm:text-lg">{item.title}</h4>
                          <p className="text-rose-200/80 text-xs sm:text-sm mt-1">
                            {item.sub}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="relative reveal-scale delay-200 flex justify-center lg:justify-end">
                  <div className="relative bg-white p-2 sm:p-3 rounded-3xl sm:rounded-[3rem] shadow-2xl w-full max-w-md lg:w-auto">
                    <img
                      src="founder.png"
                      alt="Founder"
                      loading="lazy"
                      decoding="async"
                      className="rounded-2xl sm:rounded-[2.8rem] object-cover object-top h-[380px] sm:h-[500px] w-full lg:w-[450px] bg-slate-50"
                    />
                    <div className="absolute -bottom-4 -left-2 sm:-bottom-6 sm:-left-6 bg-white p-3 sm:p-6 rounded-2xl sm:rounded-3xl shadow-xl border border-slate-100 animate-float-delayed flex items-center gap-3 sm:gap-4">
                      <div className="w-9 h-9 sm:w-12 sm:h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                        <Icon name="shield-check" className="w-5 h-5 sm:w-6 sm:h-6" />
                      </div>
                      <p className="text-[11px] sm:text-xs font-medium text-slate-600">
                        100% Secure Platform
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 10 Reasons marquee */}
          <section className="py-14 sm:py-24 bg-white overflow-hidden border-b border-slate-100">
            <div className="container mx-auto px-4 md:px-6 max-w-7xl mb-10 sm:mb-16 text-center reveal">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 mb-3 sm:mb-4">
                10 reasons Nigerian parents choose SkulCredit
              </h2>
              <p className="text-sm sm:text-base text-slate-500 max-w-2xl mx-auto">
                Designed to make school fee payments easier, more flexible, and
                less stressful every term.
              </p>
            </div>
            <div className="relative w-full flex overflow-hidden group reveal delay-200">
              <div className="animate-marquee marquee-wrapper gap-4 sm:gap-6 pr-4 sm:pr-6">
                {[0, 1].map((set) => (
                  <div key={set} className="flex items-center gap-4 sm:gap-6">
                    {REASONS.map((r) => (
                      <div
                        key={`${set}-${r.num}`}
                        className="w-[270px] sm:w-[350px] p-6 sm:p-8 bg-slate-50 rounded-3xl sm:rounded-[2rem] border border-slate-100 flex-shrink-0 hover:bg-white hover:shadow-xl transition-all"
                      >
                        <div
                          className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-${r.color}-100 text-${r.color}-700 font-bold text-xs sm:text-sm flex items-center justify-center mb-4 sm:mb-5`}
                        >
                          {r.num}
                        </div>
                        <p className="text-xs sm:text-base text-slate-700 font-medium mb-4 sm:mb-6">
                          {r.desc}
                        </p>
                        <h4 className="font-bold text-xs sm:text-sm text-slate-900">
                          {r.title}
                        </h4>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        <div className={activeView === "company" ? "block" : "hidden"}>
          <section className="pt-28 pb-16 sm:pt-40 sm:pb-24 bg-white relative z-20 overflow-hidden">
            <div className="container mx-auto px-4 md:px-6 max-w-7xl relative z-10">
              <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 reveal">
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 mb-4 sm:mb-6 tracking-tight leading-tight">
                  Making Education Financially Accessible
                </h1>
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-medium">
                  SkulCredit is Africa&apos;s education financing infrastructure built to remove the burden of upfront tuition. We partner with schools, financial institutions and technology providers to make education accessible through structured payment solutions while improving school cash flow and sustainability.
                </p>
              </div>

              {/* Mission & Vision */}
              <div className="grid md:grid-cols-2 gap-6 sm:gap-8 mb-16 sm:mb-20">
                <div className="bg-slate-50 p-7 sm:p-10 rounded-3xl sm:rounded-[2.5rem] shadow-card border border-slate-100 reveal-left flex flex-col justify-center text-center hover:-translate-y-2 transition-transform duration-500">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 bg-rose-100 rounded-2xl flex items-center justify-center text-rose-900 mx-auto mb-4 sm:mb-6">
                    <Icon name="target" className="w-7 h-7 sm:w-8 sm:h-8" />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-3 sm:mb-4">Mission</h3>
                  <p className="text-sm sm:text-base text-slate-500 leading-relaxed font-medium">
                    Enable every child to stay in school through accessible financing.
                  </p>
                </div>
                <div className="bg-slate-50 p-7 sm:p-10 rounded-3xl sm:rounded-[2.5rem] shadow-card border border-slate-100 reveal-right flex flex-col justify-center text-center hover:-translate-y-2 transition-transform duration-500">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 bg-rose-100 rounded-2xl flex items-center justify-center text-rose-900 mx-auto mb-4 sm:mb-6">
                    <Icon name="eye" className="w-7 h-7 sm:w-8 sm:h-8" />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-3 sm:mb-4">Vision</h3>
                  <p className="text-sm sm:text-base text-slate-500 leading-relaxed font-medium">
                    Become Africa&apos;s leading education financing infrastructure.
                  </p>
                </div>
              </div>

              {/* The Challenge & Solution */}
              <div className="mb-16 sm:mb-20">
                <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-8 sm:mb-10 text-center reveal">
                  The Challenge &amp; Our Solution
                </h3>
                <div className="grid lg:grid-cols-2 gap-8 sm:gap-12 items-center">
                  <div className="space-y-4 sm:space-y-6 reveal-left">
                    {[
                      {
                        icon: "alert-circle",
                        title: "Lump-Sum Debt",
                        desc: "Millions of families struggle with large upfront tuition payments, causing immense financial stress.",
                      },
                      {
                        icon: "trending-down",
                        title: "Delayed Revenue",
                        desc: "Schools experience inconsistent cash flow, affecting teacher salaries and critical operations.",
                      },
                      {
                        icon: "x-circle",
                        title: "Accessibility",
                        desc: "Traditional lending products are slow, complex and inaccessible to those who need them most.",
                      },
                    ].map((c, idx) => (
                      <div key={idx} className="bg-slate-50 p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-100 shadow-sm flex items-start gap-4 transition-transform hover:-translate-y-1">
                        <div className="mt-1 text-rose-600 shrink-0">
                          <Icon name={c.icon} className="w-5 h-5 sm:w-6 sm:h-6" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm sm:text-base">{c.title}</h4>
                          <p className="text-slate-500 text-xs sm:text-sm mt-1 leading-relaxed">{c.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-rose-900 rounded-3xl sm:rounded-[2.5rem] p-7 sm:p-8 md:p-10 text-white shadow-[0_20px_50px_-12px_rgba(136,19,55,0.4)] reveal-right border border-rose-800">
                    <h4 className="text-2xl sm:text-3xl font-extrabold mb-3 sm:mb-4">Our Solution</h4>
                    <p className="text-rose-100 text-sm sm:text-base mb-6 sm:mb-8 font-medium leading-relaxed">
                      SkulCredit pays schools upfront while parents repay through monthly instalments.
                    </p>
                    <ul className="space-y-5 sm:space-y-6">
                      {[
                        { icon: "shield-check", title: "Secure Ecosystem", desc: "A unified fintech hub connecting schools, parents, and partners." },
                        { icon: "users", title: "For Parents", desc: "Flexible repayments & zero financial stress." },
                        { icon: "building", title: "For Schools", desc: "Instant liquidity & operational sustainability." },
                      ].map((s, idx) => (
                        <li key={idx} className="flex items-start gap-4">
                          <div className="mt-1 text-rose-300 shrink-0">
                            <Icon name={s.icon} className="w-5 h-5 sm:w-6 sm:h-6" />
                          </div>
                          <div>
                            <h5 className="font-bold text-base sm:text-lg">{s.title}</h5>
                            <p className="text-rose-200 text-xs sm:text-sm mt-1">{s.desc}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Business Model */}
              <div className="mb-16 sm:mb-24">
                <div className="text-center mb-10 sm:mb-12 reveal">
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-3 sm:mb-4">Business Model</h3>
                  <p className="text-sm sm:text-base text-slate-500 font-medium">
                    Massive Recurring Financial Ecosystem. Scalable B2B2C Infrastructure.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3 sm:gap-4 mt-5 sm:mt-6">
                    <span className="px-4 sm:px-5 py-1.5 sm:py-2 bg-rose-50 rounded-full text-xs sm:text-sm font-bold text-rose-900 shadow-sm border border-rose-100">
                      12M+ PRIVATE STUDENTS
                    </span>
                    <span className="px-4 sm:px-5 py-1.5 sm:py-2 bg-rose-50 rounded-full text-xs sm:text-sm font-bold text-rose-900 shadow-sm border border-rose-100">
                      3 CYCLES / YEAR
                    </span>
                  </div>
                </div>
                <div className="grid md:grid-cols-3 gap-6 sm:gap-8">
                  {[
                    { num: "01", title: "Schools", desc: "Receive tuition fees instantly at the start of the term, securing revenue." },
                    { num: "02", title: "Parents", desc: "Repay monthly via our automated digital platform over the term." },
                    { num: "03", title: "Revenue", desc: "SkulCredit earns service and transaction fees while managing the ecosystem." },
                  ].map((b, idx) => (
                    <div key={idx} className={`bg-slate-50 p-7 sm:p-8 rounded-3xl border border-slate-100 shadow-card text-center reveal-scale delay-${(idx + 1) * 100} hover:-translate-y-2 transition-transform`}>
                      <div className="text-5xl sm:text-6xl font-black text-rose-50 mb-3 sm:mb-4 tracking-tighter">{b.num}</div>
                      <h4 className="text-lg sm:text-xl font-bold text-slate-900 mb-2 sm:mb-3">{b.title}</h4>
                      <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">{b.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Technology & Status */}
              <div className="grid lg:grid-cols-2 gap-12 sm:gap-16 mb-16 sm:mb-24 items-center">
                <div className="reveal-left">
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-6 sm:mb-8">Status &amp; Timeline 2026</h3>
                  <ul className="space-y-4 sm:space-y-5">
                    {[
                      "Pilot Launch",
                      "Pilot Schools Onboarded",
                      "API Integrations Underway",
                      "Strategic Banking Partnerships",
                      "Lending Infrastructure Ready",
                    ].map((statusItem, idx) => (
                      <li key={idx} className="flex items-center gap-4 text-sm sm:text-base text-slate-700 font-medium bg-slate-50 p-4 rounded-2xl shadow-sm border border-slate-100">
                        <Icon name="check-circle" className="w-5 h-5 sm:w-6 sm:h-6 text-green-500 shrink-0" /> {statusItem}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="reveal-right">
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-6 sm:mb-8">Technology</h3>
                  <div className="grid grid-cols-2 gap-4 sm:gap-6">
                    {[
                      { icon: "code", title: "Secure APIs", desc: "Seamless connectivity for financial partners." },
                      { icon: "cpu", title: "Automated Scoring", desc: "Automated scoring and risk management." },
                      { icon: "layout-dashboard", title: "Dashboards", desc: "Elegant interface for monthly tracking." },
                      { icon: "lock", title: "Security", desc: "End-to-end encryption and enterprise safety." },
                    ].map((t, idx) => (
                      <div key={idx} className="bg-slate-50 p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-rose-50 rounded-xl flex items-center justify-center text-rose-900 mb-3 sm:mb-4">
                          <Icon name={t.icon} className="w-5 h-5 sm:w-6 sm:h-6" />
                        </div>
                        <h4 className="font-bold text-slate-900 text-sm sm:text-base">{t.title}</h4>
                        <p className="text-xs text-slate-500 mt-1.5 sm:mt-2 leading-relaxed">{t.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Executive Team */}
              <div className="text-center reveal">
                <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-3 sm:mb-4">Executive Team</h3>
                <p className="text-sm sm:text-base text-slate-500 mb-10 sm:mb-16">
                  The minds behind SkulCredit&apos;s infrastructure.
                </p>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-10 sm:gap-y-12">
                  {[
                    { name: "Olatunbosun Raji", role: "FOUNDER & CEO", initials: "OR" },
                    { name: "Venkat Sai", role: "LEAD – PRODUCT & TECH", initials: "VS" },
                    { name: "Adefemi Bello", role: "PRODUCT DESIGN", initials: "AB" },
                    { name: "Funminiyi Ogunmakin", role: "DATABASE MANAGEMENT", initials: "FO" },
                    { name: "David Akpele", role: "ENGINEERING", initials: "DA" },
                  ].map((m, idx) => (
                    <div key={idx} className="group">
                      <div className="w-24 h-24 sm:w-32 sm:h-32 md:w-36 md:h-36 rounded-full mx-auto mb-4 sm:mb-5 bg-[#881337] text-white flex items-center justify-center text-2xl sm:text-3xl font-bold border-4 border-white shadow-xl group-hover:scale-105 group-hover:border-rose-100 transition-all duration-300">
                        {m.initials}
                      </div>
                      <h4 className="font-bold text-slate-900 text-sm sm:text-lg">{m.name}</h4>
                      <p className="text-[10px] sm:text-xs font-black text-rose-600 uppercase tracking-widest mt-1.5 sm:mt-2">
                        {m.role}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className={activeView === "schools" ? "block" : "hidden"}>
          <section className="bg-white pt-28 pb-24 sm:pt-40 sm:pb-48 text-center text-rose-900 relative z-0 overflow-hidden">
            <div className="container mx-auto px-4 md:px-6 max-w-7xl relative z-10 reveal">
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold mb-4 sm:mb-6 tracking-tight max-w-4xl mx-auto">
                Making school fees simple, flexible, and stress-free
              </h1>
              <p className="text-rose-700 text-sm sm:text-lg md:text-xl max-w-2xl mx-auto font-medium">
                Apply once. Verify securely. Choose a plan. We pay your school,
                parents repay flexibly.
              </p>
            </div>
          </section>

          <section className="-mt-24 relative z-10 pb-24">
            <div className="container mx-auto px-4 md:px-6 max-w-7xl">
              <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
                {[
                  {
                    icon: "clock",
                    title: "Quick Application",
                    desc: "Complete your application in just 5 simple steps. Get approved within 48 hours without any paperwork hassle.",
                  },
                  {
                    icon: "wallet",
                    title: "Flexible Repayment",
                    desc: "Offer parents a payment plan that works for their budget. Spread repayment within a term at a one-off service charge.",
                  },
                  {
                    icon: "shield-check",
                    title: "Verified Schools",
                    desc: "All partner schools are verified and accredited, ensuring quality education and guaranteed uninterrupted cash flows.",
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="bg-rose-900 p-10 rounded-[2.5rem] text-center shadow-[0_20px_40px_-15px_rgba(136,19,55,0.25)] border border-rose-800 reveal hover:-translate-y-2 transition-transform duration-500"
                  >
                    <div className="w-16 h-16 bg-rose-800 rounded-full flex items-center justify-center text-white mx-auto mb-6">
                      <Icon name={item.icon} className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-4">
                      {item.title}
                    </h3>
                    <p className="text-rose-100 leading-relaxed font-medium text-sm">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* School partner marquee */}
          <section className="py-24 bg-[#F8FAFC] border-t border-slate-100">
            <div className="container mx-auto px-4 md:px-6 max-w-7xl">
              <div className="text-center max-w-2xl mx-auto mb-16 reveal">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-rose-100/80 text-rose-900 rounded-full text-xs font-bold uppercase tracking-wider mb-6 border border-rose-200/50">
                  <Icon name="award" className="w-4 h-4" /> Our Network
                </div>
                <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4 tracking-tight">
                  Prestigious Schools Trust Us
                </h2>
                <p className="text-slate-500 text-lg">
                  We are proud to partner with leading institutions to make
                  education accessible.
                </p>
              </div>
              <div className="relative w-full flex overflow-hidden group">
                <div className="animate-marquee marquee-wrapper items-center gap-12 pr-12">
                  {[0, 1].map((set) => (
                    <div
                      key={set}
                      className="flex items-center gap-12 flex-shrink-0"
                    >
                      {[
                        { img: "336255632_705501197985278_7764329688078938542_n.jpg", name: "Gulf Flower Schools" },
                        { img: "images (1).jpg", name: "Dothan Comprehensive Schools" },
                        { img: "images.jpg", name: "Foster Prime Schools" },
                        { img: "WhatsApp Image 2026-03-23 at 20.48.59.jpeg", name: "Loral International Schools" },
                        { img: "WhatsApp Image 2026-03-23 at 20.50.06.jpeg", name: "St Jude's Private Schools" },
                        { img: "gracewood.jpg", name: "Gracewood International Schools" },
                        { img: "stars.jpg", name: "Stars International College" },
                        { img: "camilla.jpg", name: "Camilla Brook Place" },
                        { img: "marymount.jpg", name: "Marymount School" },
                        { img: "honeyland.png", name: "Honeyland Schools" },
                      ].map((s, j) => (
                        <img
                          key={j}
                          src={`schools/${s.img}`}
                          alt={s.name}
                          loading="lazy"
                          decoding="async"
                          className="h-24 w-auto object-contain rounded-2xl flex-shrink-0"
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* How it works – schools */}
          <section className="py-16 sm:py-24 bg-white border-t border-slate-100">
            <div className="container mx-auto px-4 md:px-6 max-w-7xl">
              <div className="grid lg:grid-cols-2 gap-12 sm:gap-16 lg:gap-24 items-center">
                <div className="space-y-12 sm:space-y-16 order-2 lg:order-1">
                  {[
                    {
                      num: "01",
                      title: "Create Account",
                      desc: "Sign up with your school's official email or phone number to access the partner portal and get started instantly.",
                    },
                    {
                      num: "02",
                      title: "Fill Application",
                      desc: "Provide basic details about your school, management, and student capacity in just a few easy, secure steps.",
                    },
                    {
                      num: "03",
                      title: "Get Approved",
                      desc: "Our dedicated compliance team reviews your submission and confirms your eligibility status quickly to activate your profile.",
                    },
                    {
                      num: "04",
                      title: "Fees Disbursed",
                      desc: "Once a parent is approved, we send the total tuition funds directly to your official school bank account.",
                    },
                  ].map((step, i) => (
                    <div
                      key={i}
                      className={`relative reveal-left delay-${(i + 1) * 100}`}
                    >
                      <div className="absolute -top-8 sm:-top-10 -left-3 sm:-left-6 text-6xl sm:text-8xl font-black text-outline-rose pointer-events-none select-none">
                        {step.num}
                      </div>
                      <div className="relative z-10 pl-4">
                        <h3 className="text-xl sm:text-2xl font-bold text-rose-900 mb-1.5 sm:mb-2">
                          {step.title}
                        </h3>
                        <p className="text-sm sm:text-base text-slate-500 leading-relaxed">
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="order-1 lg:order-2 text-center lg:text-right lg:pl-10 reveal-right">
                  <h2 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-rose-900 mb-4 sm:mb-6 tracking-tight leading-[1.1]">
                    How It Works for <br />
                    Partner School
                  </h2>
                  <p className="text-slate-600 text-sm sm:text-lg md:text-xl mb-6 sm:mb-10 max-w-md mx-auto lg:ml-auto lg:mr-0 font-medium">
                    A simple process to help your students get their tuition
                    covered while guaranteeing your cash flow.
                  </p>
                  <Link to="/auth/school">
                    <button className="px-7 sm:px-10 py-3 sm:py-4 bg-rose-900 text-white rounded-full text-sm sm:text-base font-bold shadow-xl hover:bg-rose-800 transition-colors">
                      Start Application
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* Eligibility criteria */}
          <section className="py-16 sm:py-32 bg-[#F8FAFC]">
            <div className="container mx-auto px-4 md:px-6 max-w-7xl reveal-scale">
              <div className="max-w-5xl mx-auto bg-white border-2 border-rose-900/10 rounded-3xl sm:rounded-[2.5rem] p-6 sm:p-8 md:p-14 shadow-xl">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-3 sm:mb-4">
                  Eligibility Criteria:
                </h2>
                <p className="text-sm sm:text-base text-slate-600 font-medium mb-6 sm:mb-10">
                  To be eligible to join the Skulcredit network as a partner
                  school, your institution must meet the following requirements:
                </p>
                <ul className="space-y-4 sm:space-y-6">
                  {SCHOOL_ELIGIBILITY.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 sm:gap-5 group">
                      <div className="mt-0.5 sm:mt-1 flex-shrink-0 text-rose-800">
                        <Icon name="check" className="w-5 h-5 sm:w-6 sm:h-6 stroke-[3]" />
                      </div>
                      <p className="text-sm sm:text-base text-slate-700 font-medium group-hover:text-rose-900 transition-colors">
                        {item}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </div>

        <section
          id="faq"
          className="py-16 sm:py-32 bg-slate-50 relative overflow-hidden"
        >
          <div className="container mx-auto px-4 md:px-6 max-w-7xl relative z-10">
            <div className="grid lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-24">
              <div className="lg:col-span-4 reveal-left">
                <div className="lg:sticky lg:top-32 text-left space-y-4 sm:space-y-6">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-rose-100 text-rose-900 rounded-full text-xs font-bold uppercase tracking-wider">
                    Support
                  </div>
                  <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 leading-tight">
                    Frequently Asked Questions
                  </h2>
                  <p className="text-slate-500 text-sm sm:text-lg">
                    Can't find the answer you're looking for? Reach out to our
                    customer support team anytime.
                  </p>
                  <a
                    href="#contact-us"
                    className="inline-flex items-center gap-2 text-rose-900 text-sm sm:text-base font-bold hover:gap-3 transition-all mt-2 sm:mt-4 border-b-2 border-rose-200 hover:border-rose-900 pb-1"
                  >
                    Contact Support{" "}
                    <Icon name="arrow-right" className="w-4 h-4 sm:w-5 sm:h-5" />
                  </a>
                </div>
              </div>
              <div className="lg:col-span-8 space-y-3 sm:space-y-4">
                {FAQ_ITEMS.map((item, i) => (
                  <div
                    key={i}
                    onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                    className="bg-white border border-slate-200 rounded-2xl sm:rounded-[1.5rem] p-4 sm:p-6 md:p-8 cursor-pointer hover:shadow-lg transition-all duration-300 group reveal-right"
                  >
                    <div className="flex justify-between items-center pointer-events-none">
                      <h3 className="font-bold text-slate-900 text-sm sm:text-lg group-hover:text-rose-900 transition-colors pr-3 sm:pr-4">
                        {item.q}
                      </h3>
                      <div
                        className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shadow-sm transform transition-all duration-300 flex-shrink-0 ${activeFaq === i ? "bg-rose-900 text-white rotate-180" : "bg-slate-50 text-slate-900 group-hover:bg-rose-900 group-hover:text-white"}`}
                      >
                        <Icon name="chevron-down" className="w-4 h-4 sm:w-5 sm:h-5" />
                      </div>
                    </div>
                    <div
                      className={`overflow-hidden transition-all duration-500 ease-in-out ${activeFaq === i ? "max-h-[500px] opacity-100 mt-4 sm:mt-6" : "max-h-0 opacity-0"}`}
                    >
                      <p className="pt-3 sm:pt-6 text-xs sm:text-base leading-relaxed text-slate-600">
                        {item.a}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
        <section id="contact-us" className="bg-white py-12 md:py-20">
          <div className="max-w-7xl mx-auto px-4 md:px-6">
            <div className="bg-[#87144B] text-white rounded-2xl md:rounded-[2.5rem] p-6 md:p-10 lg:p-16 shadow-lg relative overflow-hidden">
              <div className="absolute w-52 md:w-72 h-52 md:h-72 bg-white/10 rounded-full blur-3xl -top-16 -right-16" />
              <div className="absolute w-40 md:w-60 h-40 md:h-60 bg-black/20 rounded-full blur-3xl -bottom-16 -left-16" />
              <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center relative z-10">
                <div>
                  <h2 className="text-2xl md:text-4xl font-bold mb-3 md:mb-4">
                    Join the Waitlist
                  </h2>
                  <p className="text-white/80 text-sm md:text-base mb-6 md:mb-8">
                    We're building a better way to pay school fees. Join now and
                    be first in line.
                  </p>
                  <div className="space-y-3 md:space-y-4 text-sm md:text-base">
                    {[
                      { icon: "📞", text: "09168349890" },
                      { icon: "✉️", text: "hello@getskulcreditng.com" },
                    ].map((c) => (
                      <div
                        key={c.text}
                        className="flex items-center gap-3 md:gap-4"
                      >
                        <div className="w-10 h-10 md:w-12 md:h-12 bg-white/10 rounded-xl flex items-center justify-center">
                          {c.icon}
                        </div>
                        <span>{c.text}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <form
                  action="https://formsubmit.co/hello@getskulcreditng.com"
                  method="POST"
                  onSubmit={handleWaitlistSubmit}
                  className="space-y-3 md:space-y-4"
                >
                  <input
                    type="hidden"
                    name="_subject"
                    value="New Lead - SkulCredit"
                  />
                  <input type="hidden" name="_captcha" value="false" />
                  <input type="hidden" name="User Type" value={waitlistType} />

                  <div className="flex gap-3 mb-2">
                    {(["parent", "school"] as WaitlistType[]).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setWaitlistType(t)}
                        className={`px-4 py-2 rounded-lg text-xs md:text-sm font-medium capitalize ${waitlistType === t ? "bg-white text-[#87144B]" : "bg-white/20 text-white"}`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>

                  {waitlistType === "parent" ? (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                          name="First Name"
                          type="text"
                          placeholder="First name"
                          required
                          className="px-3 py-2 md:py-3 text-sm rounded-lg bg-white/20 text-white placeholder-white/60 focus:outline-none"
                        />
                        <input
                          name="Last Name"
                          type="text"
                          placeholder="Last name"
                          required
                          className="px-3 py-2 md:py-3 text-sm rounded-lg bg-white/20 text-white placeholder-white/60 focus:outline-none"
                        />
                      </div>
                      <input
                        name="Email"
                        type="email"
                        placeholder="Email address"
                        required
                        className="w-full px-3 py-2 md:py-3 text-sm rounded-lg bg-white/20 text-white placeholder-white/60 focus:outline-none"
                      />
                      <textarea
                        name="Message"
                        rows={3}
                        placeholder="Message (optional)"
                        className="w-full px-3 py-2 md:py-3 text-sm rounded-lg bg-white/20 text-white placeholder-white/60 focus:outline-none"
                      />
                    </>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                          name="School Name"
                          type="text"
                          placeholder="School Name"
                          required
                          className="px-3 py-2 md:py-3 text-sm rounded-lg bg-white/20 text-white placeholder-white/60 focus:outline-none"
                        />
                        <input
                          name="Contact Person"
                          type="text"
                          placeholder="Contact Person"
                          required
                          className="px-3 py-2 md:py-3 text-sm rounded-lg bg-white/20 text-white placeholder-white/60 focus:outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                          name="Email"
                          type="email"
                          placeholder="Official Email"
                          required
                          className="px-3 py-2 md:py-3 text-sm rounded-lg bg-white/20 text-white placeholder-white/60 focus:outline-none"
                        />
                        <input
                          name="Phone Number"
                          type="tel"
                          placeholder="Phone Number"
                          required
                          className="px-3 py-2 md:py-3 text-sm rounded-lg bg-white/20 text-white placeholder-white/60 focus:outline-none"
                        />
                      </div>
                      <textarea
                        name="School Address"
                        rows={2}
                        placeholder="Full physical address"
                        required
                        className="w-full px-3 py-2 md:py-3 text-sm rounded-lg bg-white/20 text-white placeholder-white/60 focus:outline-none resize-none"
                      />
                    </>
                  )}

                  <button
                    type="submit"
                    disabled={waitlistStatus === "loading"}
                    className="w-full bg-white text-[#87144B] py-2 md:py-3 rounded-lg text-sm font-medium hover:scale-[1.02] transition disabled:opacity-50"
                  >
                    {waitlistStatus === "loading"
                      ? "Submitting…"
                      : "Join Waitlist"}
                  </button>
                  {waitlistStatus === "success" && (
                    <p className="text-green-300 text-xs">
                       Submitted successfully! We will be in touch.
                    </p>
                  )}
                  {waitlistStatus === "error" && (
                    <p className="text-rose-300 text-xs">
                      An error occurred. Please try again.
                    </p>
                  )}
                </form>
              </div>
            </div>
          </div>
        </section>
        <PublicFooter />
      </main>
    </>
  );
};

export default HomePage;
