import { gsap } from "gsap";

const widgets = [
  { image: "/assets/01.jpg", name: "Magnetic" },
  { image: "/assets/02.jpg", name: "Genuine" },
  { image: "/assets/03.jpg", name: "Modern" },
  { image: "/assets/04.jpg", name: "Enigmatic" },
  { image: "/assets/05.jpg", name: "Sophisticated" },
  { image: "/assets/06.jpg", name: "Dreamy" },
  { image: "/assets/07.jpg", name: "Vibrant" },
  { image: "/assets/08.jpg", name: "Authentic" },
  { image: "/assets/09.jpg", name: "Spontaneous" },
  { image: "/assets/10.jpg", name: "Fascinating" },
];

//INTRO ANIMATION

const introTl = gsap.timeline();

introTl
  .to(".intro-title", {
    opacity: 1,
    scale: 1,
    duration: 2, // Un poco más lento para que sea suave
    ease: "power2.out",
    y: 0,
  })

  .to(".intro-title", {
    scale: 10,
    opacity: 0,
    duration: 2,
    ease: "power4.in",
    delay: 2,
  })

  .to(
    ".intro-overlay",
    {
      opacity: 0,
      duration: 1,
      pointerEvents: "none",
      onComplete: () => {
        document.querySelector(".intro-overlay").style.display = "none";
      },
    },
    "-=0.5"
  )

  .to(
    ".widgets",
    {
      opacity: 1,
      scale: 1,
      duration: 1.5,
      ease: "elastic.out(1, 0.75)",
    },
    "-=1"
  );


//SVG WHEEL ANIMATION 

const lerp = (a, b, t) => a + (b - a) * t;

const createSVG = (type, attrs = {}) => {
  const svgElement = document.createElementNS(
    "http://www.w3.org/2000/svg",
    type
  );
  Object.entries(attrs).forEach(([k, v]) => svgElement.setAttribute(k, v));
  return svgElement;
};

let svg, centerX, centerY, outerRadius;
let currentIndicatorRotation = 0;
let targetIndicatorRotation = 0;
let currentSpinnerRotation = 0;
let targetSpinnerRotation = 0;
let lastTime = performance.now();
let lasSegmentIndex = -1;

const createWidgetSpinner = () => {
  const container = document.querySelector(".widgets");
  const viewportSize = Math.min(window.innerWidth, window.innerHeight);
  outerRadius = viewportSize * 0.4; //radio exterior
  const innerRadius = viewportSize * 0.25; //radio interior
  centerX = window.innerWidth / 2; //centro de la pantalla
  centerY = window.innerHeight / 2; //centro de la pantalla

  svg = createSVG("svg", { id: "widget-svg" });
  const defs = createSVG("defs");
  svg.appendChild(defs);

  const anglePerSegment = (2 * Math.PI) / widgets.length; //a cada elemento le da la misma porción del anillo (en este caso 10 widgets)

  for (let i = 0; i < widgets.length; i++) {
    //recorrer los widgets y generar la geometría para cada corte
    const startAngle = i * anglePerSegment - Math.PI / 2; //angulo de inicio de cada corte
    const endAngle = (i + 1) * anglePerSegment - Math.PI / 2; //angulo de fin de cada corte
    const midAngle = (startAngle + endAngle) / 2; //angulo medio de cada corte

    const clipPath = createSVG("clipPath", { id: `clip-${i}` });
    const path = `M ${centerX + outerRadius * Math.cos(startAngle)} 
    ${
      centerY + outerRadius * Math.sin(startAngle)
    } A ${outerRadius} ${outerRadius} 0 0 1 
    ${centerX + outerRadius * Math.cos(endAngle)}
    ${centerY + outerRadius * Math.sin(endAngle)}
    L ${centerX + innerRadius * Math.cos(endAngle)}
    ${centerY + innerRadius * Math.sin(endAngle)}
    A ${innerRadius} ${innerRadius} 0 0 0 
    ${centerX + innerRadius * Math.cos(startAngle)}
    ${centerY + innerRadius * Math.sin(startAngle)}
    Z
    `;

    clipPath.appendChild(createSVG("path", { d: path }));
    defs.appendChild(clipPath);

    const g = createSVG("g", {
      "clip-path": `url(#clip-${i})`,
      "data-segment": i,
    });

    //Calcular el centro del corte

    const segmentRadius = (innerRadius + outerRadius) / 2;
    const segmentX = centerX + Math.cos(midAngle) * segmentRadius;
    const segmentY = centerY + Math.sin(midAngle) * segmentRadius;

    //Calcular que tan alta y ancha será la imagen

    const arcLength = outerRadius * anglePerSegment;
    const imgWidth = arcLength * 1.25;
    const imgHeight = (outerRadius - innerRadius) * 1.25;
    const rotation = (midAngle * 180) / Math.PI + 90;

    const image = createSVG("image", {
      href: widgets[i].image,
      width: imgWidth,
      height: imgHeight,
      x: segmentX - imgWidth / 2,
      y: segmentY - imgHeight / 2,
      preserveAspectRatio: "xMidYMid slice",
      transform: `rotate(${rotation} ${segmentX} ${segmentY})`,
    });

    g.appendChild(image);
    svg.appendChild(g);
  }

  container.appendChild(svg);
};

createWidgetSpinner();

//LÓGICA QUE ACTUALIZA EL TÍTULO Y LA IMAGEN DE FONDO

const updateContent = () => {
  const relativeRotation =
    (((currentIndicatorRotation - currentSpinnerRotation) % 360) + 360) % 360;
  const segmentIndex = Math.floor(relativeRotation / 36) % widgets.length;

  if (segmentIndex !== lasSegmentIndex) {
    lasSegmentIndex = segmentIndex;

    document.querySelector(".widget-title").textContent =
      widgets[segmentIndex].name;

    const previewContainer = document.querySelector(".widget-preview-img");
    const img = document.createElement("img");
    img.src = widgets[segmentIndex].image;
    img.alt = widgets[segmentIndex].name;

    gsap.set(img, { opacity: 0 });
    previewContainer.appendChild(img);
    gsap.to(img, {
      opacity: 1,
      duration: 0.1,
      ease: "power2.out",
    });

    const allImages = previewContainer.querySelectorAll("img");

    if (allImages.length > 3) {
      for (let i = 0; i < allImages.length - 3; i++) {
        previewContainer.removeChild(allImages[i]);
      }
    }
  }
};

//ANIMAR LA PROPIA RUEDA

const animate = () => {
  const currentTime = performance.now();
  let deltaTime = (currentTime - lastTime) / 2000;
  lastTime = currentTime;
  deltaTime = Math.min(deltaTime, 0.1);

  targetIndicatorRotation += 18 * deltaTime;
  targetSpinnerRotation -= 18 * 0.25 * deltaTime;

  currentIndicatorRotation = lerp(
    currentIndicatorRotation,
    targetIndicatorRotation,
    0.1
  );
  currentSpinnerRotation = lerp(
    currentSpinnerRotation,
    targetSpinnerRotation,
    0.1
  );

  document
    .getElementById("widget-indicator")
    .setAttribute(
      "transform",
      `rotate(${currentIndicatorRotation % 360} ${centerX} ${centerY})`
    );

  svg.querySelectorAll("[data-segment]").forEach((seg) => {
    seg.setAttribute(
      "transform",
      `rotate(${currentSpinnerRotation % 360} ${centerX} ${centerY})`
    );
  });
  updateContent();

  requestAnimationFrame(animate);
};

//INDICATOR

const innerRadius = outerRadius * 0.625;
const widgetIndicator = createSVG("line", {
  id: "widget-indicator",
  x1: centerX,
  y1: centerY - innerRadius * 0.85,
  x2: centerX,
  y2: centerY - outerRadius * 1.05,
});

svg.appendChild(widgetIndicator);

animate();

window.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    const delta = e.deltaY * 0.05;
    targetIndicatorRotation += delta;
    targetSpinnerRotation -= delta;
  },
  { passive: false }
);

window.addEventListener("resize", () => {
  if (svg) svg.remove();
  createWidgetSpinner();

  const innerRadius = outerRadius * 0.625;
  const widgetIndicator = createSVG("line", {
    id: "widget-indicator",
    x1: centerX,
    y1: centerY - innerRadius * 0.85,
    x2: centerX,
    y2: centerY - outerRadius * 1.05,
  });

  svg.appendChild(widgetIndicator);
});


