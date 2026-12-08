export const profile = {
  name: "Akindu Himan",
  email: "akindu.22@cse.mrt.ac.lk",
  github: "https://github.com/AkinduH",
  linkedin: "https://linkedin.com/in/akinduh",
  huggingface: "https://huggingface.co/AkinduH",
  kaggle: "https://www.kaggle.com/akinduhiman",
};

export type Project = {
  id: string;
  title: string;
  cardTitle?: string;
  category: string;
  description: string;
  tags: string[];
  color: string;
  details: string;
  contribution: string[];
  links: { label: string; href: string }[];
};

export const projects: Project[] = [
  {
    id: "patch-backporting",
    title: "Agentic Automated Patch Backporting Across Multiple Programming Languages",
    cardTitle: "Agentic Patch Backporting",
    category: "Final-year research · Ongoing",
    description: "An agentic approach to adapting patches for older software versions, resolving version-specific conflicts while preserving functional correctness.",
    tags: ["Agentic AI", "LLMs", "Software engineering", "Multi-language analysis"],
    color: "green",
    details: "Ongoing final-year research into automated patch backporting across multiple programming languages, using AI agents to adapt fixes to older versions of software.",
    contribution: [
      "Developing an agentic approach to adapting patches and resolving version-specific conflicts.",
      "Evaluating backporting effectiveness and functional correctness across programming languages.",
      "Studying execution efficiency, cross-language generalizability, and failure characteristics.",
    ],
    links: [],
  },
  {
    id: "paradise",
    title: "Paradise Sri Lanka",
    category: "AI-powered travel companion",
    description: "A little local knowledge. A lot of intelligence. Personalized itineraries, destination discovery, and a RAG-powered travel companion.",
    tags: ["LangChain", "Gemini", "FAISS", "Mistral"],
    color: "slate",
    details: "An AI-powered tourism platform that brings itinerary planning, destination recommendations, and contextual travel assistance into one experience.",
    contribution: [
      "Built a Python and Gemini API backend for personalized itinerary generation.",
      "Developed destination recommendations with TF-IDF and cosine similarity.",
      "Built a LangChain and FAISS RAG chatbot using Mistral SLM, Gemini, and Tavily.",
    ],
    links: [
      { label: "View project", href: "https://github.com/AkinduH/Sri-Lanka-Travel-Companion-App" },
      { label: "Recommendation model", href: "https://github.com/AkinduH/Travel-Recommendation-Model" },
    ],
  },
  {
    id: "smartcare",
    title: "SmartCare",
    category: "Cardiac monitoring meets AI",
    description: "Turning heartbeats into actionable insights with ECG anomaly detection and a medically grounded AI assistant.",
    tags: ["LSTM", "Medical AI", "RAG", "Function calling"],
    color: "purple",
    details: "Part of an IoT-enabled smart cardiac Holter monitoring ecosystem. Winner of the SLIoT Challenge 2025 Open Category.",
    contribution: [
      "Developed an LSTM-based anomaly detection model for ECG data.",
      "Wrapped the model in an AI agent to report anomalies to patients and healthcare providers.",
      "Built a RAG assistant with Palmyra-Med-70B-32k and function calling for contextual health insights.",
    ],
    links: [{ label: "View project", href: "https://github.com/SahanWeerasiri/Smart_Holter_Monitor" }],
  },
  {
    id: "geniecart",
    title: "GenieCart",
    category: "A smarter kind of shopping",
    description: "Autonomous shopping agents that find, compare, and organize products. Making intelligent commerce feel effortless.",
    tags: ["AutoGen", "Python", "Next.js", "AI agents"],
    color: "orange",
    details: "An AI-powered recommendation and e-commerce automation platform exploring the foundations of autonomous machine customers.",
    contribution: [
      "Built machine learning recommendations and AutoGen-powered agents for product filtering and analysis.",
      "Automated unstructured-to-CSV conversion and product organization with vectorization.",
      "Implemented a modular backend and a responsive Next.js web application.",
    ],
    links: [
      { label: "View project", href: "https://github.com/Cognic-AI/Project_GenieCart" },
      { label: "Read the story", href: "https://medium.com/@AkinduH/machine-customers-the-future-of-e-commerce-1521743c6a66" },
    ],
  },
  {
    id: "qwen",
    title: "Qwen2.5-3B-Instruct Fine-Tuning",
    category: "Research-aware Qwen fine-tuning",
    description: "Teaching a 3B-parameter model to understand DeepSeek research. Efficient fine-tuning, from custom dataset to deployment.",
    tags: ["Qwen 2.5", "QLoRA", "RAGAS", "Hugging Face"],
    color: "blue",
    details: "Supervised fine-tuning of Qwen2.5-3B-Instruct on a custom Q&A dataset built from DeepSeek research papers.",
    contribution: [
      "Created the training dataset using VisionAgent document extraction and RAGAS.",
      "Applied QLoRA with 4-bit quantization for memory-efficient training.",
      "Published both the fine-tuned model and the dataset on Hugging Face.",
    ],
    links: [
      { label: "Explore the model", href: "https://huggingface.co/AkinduH/Qwen2.5-3B-Instruct-Fine-Tuned-on-Deepseek-Research-Papers" },
      { label: "View dataset", href: "https://huggingface.co/datasets/AkinduH/Deepseek_research_paper_Q_and_A_for_model_fine_tuning" },
    ],
  },
  {
    id: "forecasting",
    title: "Sri Lankan Prices & Indices Forecasting",
    category: "Time series analysis & prediction",
    description: "Forecasting daily prices for 17 fruits and vegetables using Central Bank of Sri Lanka data, with automated weekly model retraining.",
    tags: ["Python", "ARIMA", "Prophet", "GitHub Actions"],
    color: "teal",
    details: "A time series forecasting project using daily prices for 17 vegetable and fruit types from the Central Bank of Sri Lanka data library.",
    contribution: [
      "Cleaned and prepared historical daily price data for time series analysis.",
      "Experimented with ARIMA and Prophet for price and index forecasting.",
      "Automated weekly model retraining using GitHub Actions workflows.",
    ],
    links: [
      { label: "Model analysis", href: "https://www.kaggle.com/code/akinduhiman/sri-lankan-prices-and-indices-pred-model-analysis" },
      { label: "Explore forecasts", href: "https://www.kaggle.com/code/akinduhiman/sri-lankan-prices-and-indices-forecasting" },
    ],
  },
  {
    id: "urban-issues",
    title: "Urban Issues Detector",
    category: "Computer vision & object detection",
    description: "Detecting urban issues with a YOLOv8 model trained on a custom dataset, with the model notebook and dataset available on Kaggle.",
    tags: ["YOLOv8", "Computer vision", "Object detection", "Kaggle"],
    color: "blue",
    details: "An urban issues detection project using YOLOv8 and a custom dataset. The model notebook and dataset are available on Kaggle.",
    contribution: [
      "Trained a YOLOv8 model on a custom urban issues dataset.",
      "Shared the model notebook and dataset on Kaggle.",
    ],
    links: [
      { label: "Explore the model", href: "https://www.kaggle.com/code/akinduhiman/urban-issues-detector-yolov8" },
      { label: "View dataset", href: "https://www.kaggle.com/datasets/akinduhiman/urban-issues-dataset" },
    ],
  },
  {
    id: "rohlik-forecasting",
    title: "Rohlik Orders Forecasting Challenge",
    cardTitle: "Rohlik Orders Forecasting",
    category: "Order forecasting & data analysis",
    description: "Exploring order forecasting through a complete analysis notebook for the Rohlik Orders Forecasting Challenge on Kaggle.",
    tags: ["Time series", "Forecasting", "Data analysis", "Kaggle"],
    color: "slate",
    details: "A complete analysis notebook for the Rohlik Orders Forecasting Challenge, published on Kaggle.",
    contribution: [
      "Developed the Rohlik Orders Forecasting Complete Analysis notebook.",
      "Published the analysis on Kaggle.",
    ],
    links: [
      { label: "View Kaggle notebook", href: "https://www.kaggle.com/code/akinduhiman/rohlik-orders-forecasting-complete-analysis" },
    ],
  },
];

export const technologies = [
  "LangGraph", "PostgreSQL", "Python", "Docker", "Hugging Face",
  "TypeScript", "Qdrant", "PyTorch", "Git", "Next.js",
  "FAISS", "Java", "GCP", "FastAPI", "SQLite",
  "TensorFlow", "C++", "n8n", "MySQL", "LangChain",
  "SQL", "Kaggle", "Firebase",
];

export const awards = [
  { place: "Champion", title: "SLIoT Challenge 2025", detail: "Open Category · National IoT innovation competition", href: "https://www.slt.lk/en/news/slt-mobitel-champions-innovation-and-celebrates-next-gen-tech-talent-sliot-2025" },
  { place: "Finalist", title: "NUS Medical Grand Challenge 2026", detail: "Represented the only Sri Lankan team", href: "https://uvents.nus.edu.sg/event/mgc-2026/module/MGC_2026_Projects/project/14" },
  { place: "1st runner-up", title: "Tech-Triathlon 2024", detail: "Rootcode · Hackathon, Designthon & Datathon", href: "https://tech-triathlon.rootcode.ai/2024" },
  { place: "2nd runner-up", title: "Datastorm 6.0", detail: "OCTAVE & Rotaract Clubs of UoM and UoC", href: "https://uocfosrotaract.com/2025/07/22/data-storm-6-0-a-legacy-to-carry-forward/" },
  { place: "2nd runner-up", title: "SLIIT Codefest Datathon 2025", detail: "SLIIT in partnership with Rootcode", href: "https://www.facebook.com/SliitCodefest/posts/codefest-2025-highlights-here-are-some-memorable-moments-from-the-datathon-compe/1343628544234280/" },
  { place: "4th place", title: "PREDICTA 1.0", detail: "IEEE · University of Peradeniya" },
];

export const publications = [
  {
    venue: "ALTA 2026",
    title: "HalluSination: A Multi-Task, Multi-Domain Sinhala Hallucination Benchmark",
    description: "Research into evaluating hallucinations in Sinhala language models.",
    href: "https://alta2026.alta.asn.au/assets/papers/archival/34_HalluSination_A_Multi_Task_.pdf",
  },
  {
    venue: "ADScAI Symposium 2025",
    title: "Self Optimizing RAG System With SLM for Domain Specific Learning",
    description: "Exploring more effective domain-specific learning with small language models.",
    href: "https://dl.lib.uom.lk/items/c24f48cc-e27c-4b85-a5c9-b0d4b57893c1",
  },
];
