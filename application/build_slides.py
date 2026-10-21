"""LevelField deck. Reference style: white page, Georgia bold titles, blue italic tagline, thin rule,
one oversized number per idea, grey italic footnotes. Charts are native PowerPoint charts fed by simulation output."""
import json
import os
from lxml import etree
from pptx import Presentation
from pptx.chart.data import CategoryChartData
from pptx.dml.color import RGBColor
from pptx.enum.chart import XL_CHART_TYPE, XL_LEGEND_POSITION
from pptx.enum.dml import MSO_LINE
from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.util import Inches, Pt

HERE = os.path.dirname(os.path.abspath(__file__))
SIM = os.path.join(HERE, "..", "simulation")
EX = json.load(open(os.path.join(SIM, "example_cluster.json")))
HIST = json.load(open(os.path.join(SIM, "peak_hist.json")))
IMG = os.path.join(HERE, "images")

NAME = "LevelField"
INK = RGBColor(0x1A, 0x1A, 0x1A)
BLUE = RGBColor(0x1F, 0x4E, 0x8C)
RED = RGBColor(0xC8, 0x20, 0x2F)
GREY = RGBColor(0x6B, 0x6B, 0x6B)
LGREY = RGBColor(0xD4, 0xD4, 0xD4)
WHITE = RGBColor(255, 255, 255)
SERIF, SANS = "Georgia", "Calibri"
LM, RM = 0.65, 12.68          # content margins (inches)

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
BLANK = prs.slide_layouts[6]


def text(s, x, y, w, h, runs, size=16, color=INK, font=SANS, bold=False, italic=False,
         align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP, spacing=None, line=None):
    """runs: str, or list of paragraphs; a paragraph is str or list of (text, {overrides})."""
    b = s.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = b.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = anchor
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    paras = runs if isinstance(runs, list) else [runs]
    for i, para in enumerate(paras):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        if line:
            p.line_spacing = line
        parts = para if isinstance(para, list) else [(para, {})]
        for t, o in parts:
            r = p.add_run()
            r.text = t
            f = r.font
            f.name = o.get("font", font)
            f.size = Pt(o.get("size", size))
            f.bold = o.get("bold", bold)
            f.italic = o.get("italic", italic)
            f.color.rgb = o.get("color", color)
            if spacing or o.get("spacing"):
                r._r.get_or_add_rPr().set("spc", str(o.get("spacing", spacing)))
    return b


def _flat(shape):
    spPr = shape._element.spPr
    for e in spPr.findall("{http://schemas.openxmlformats.org/drawingml/2006/main}effectLst"):
        spPr.remove(e)
    etree.SubElement(spPr, "{http://schemas.openxmlformats.org/drawingml/2006/main}effectLst")
    st = shape._element.find("{http://schemas.openxmlformats.org/presentationml/2006/main}style")
    if st is not None:
        shape._element.remove(st)


def rect(s, x, y, w, h, fill=None, line=None, lw=1.0, shape=MSO_SHAPE.RECTANGLE):
    sh = s.shapes.add_shape(shape, Inches(x), Inches(y), Inches(w), Inches(h))
    if fill is None:
        sh.fill.background()
    else:
        sh.fill.solid()
        sh.fill.fore_color.rgb = fill
    if line is None:
        sh.line.fill.background()
    else:
        sh.line.color.rgb = line
        sh.line.width = Pt(lw)
    _flat(sh)
    return sh


def hline(s, x1, x2, y, color=INK, w=1.5):
    c = s.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, Inches(x1), Inches(y), Inches(x2), Inches(y))
    c.line.color.rgb = color
    c.line.width = Pt(w)
    _flat(c)
    return c


def vline(s, x, y1, y2, color=LGREY, w=1.0):
    c = s.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, Inches(x), Inches(y1), Inches(x), Inches(y2))
    c.line.color.rgb = color
    c.line.width = Pt(w)
    _flat(c)
    return c


def arrow(s, x1, y1, x2, y2, color=GREY, w=1.75):
    c = s.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, Inches(x1), Inches(y1), Inches(x2), Inches(y2))
    c.line.color.rgb = color
    c.line.width = Pt(w)
    ln = c.line._get_or_add_ln()
    t = etree.SubElement(ln, "{http://schemas.openxmlformats.org/drawingml/2006/main}tailEnd")
    t.set("type", "triangle")
    t.set("w", "med")
    t.set("len", "med")
    _flat(c)
    return c


def page(title, sub, n, source=None):
    s = prs.slides.add_slide(BLANK)
    s.background.fill.solid()
    s.background.fill.fore_color.rgb = WHITE
    text(s, LM, 0.34, 9, 0.25, [[(NAME.upper(), {"color": BLUE}), ("   ·   YUVAYODHA TECH   ·   CHALLENGE 01   ·   ROUND 1", {"color": GREY})]],
         size=10, bold=True, spacing=80)
    text(s, LM, 0.62, 12, 0.85, title, size=44, font=SERIF, bold=True)
    text(s, LM, 1.44, 12, 0.4, sub, size=20, font=SERIF, italic=True, color=BLUE)
    hline(s, LM, RM, 1.95, INK, 1.75)
    if source:
        text(s, LM, 6.98, 11, 0.3, source, size=9, italic=True, color=GREY)
    text(s, 12.2, 6.98, 0.48, 0.3, str(n), size=11, color=GREY, align=PP_ALIGN.RIGHT)
    return s


def photo(s, name, x, y, w, h, credit_x=None):
    s.shapes.add_picture(os.path.join(IMG, name), Inches(x), Inches(y), Inches(w), Inches(h))
    r = rect(s, x, y, w, h, fill=None, line=LGREY, lw=0.75)


def note(s, t):
    s.notes_slide.notes_text_frame.text = t


def fit(txt, size, width_in):
    """largest size <= size so that txt fits on one line of width_in inches (Georgia bold ~0.62 em/char)."""
    n = max(len(txt), 1)
    return min(size, int(width_in * 72 / (n * 0.64)))


def hero(s, x, y, w, big, caption, color=RED, size=88, cap_size=15, h=1.5):
    text(s, x, y, w, h, big, size=fit(big, size, w), font=SERIF, bold=True, color=color, anchor=MSO_ANCHOR.BOTTOM)
    text(s, x, y + h + 0.1, w, 1.0, caption, size=cap_size, italic=True, color=GREY, line=1.1)


def stat(s, x, y, w, big, label, color=BLUE, size=40, label_size=14):
    text(s, x, y, w, 0.75, big, size=fit(big, size, w), font=SERIF, bold=True, color=color)
    text(s, x, y + 0.78, w, 0.6, label, size=label_size, color=INK, line=1.05)


def style_chart_axis(ax, size=11, grid=False):
    ax.tick_labels.font.size = Pt(size)
    ax.tick_labels.font.name = SANS
    ax.tick_labels.font.color.rgb = GREY
    ax.has_major_gridlines = grid
    ax.format.line.color.rgb = LGREY


def tick_skip(chart, n):
    cat = chart.category_axis._element
    anchor = cat.find("{http://schemas.openxmlformats.org/drawingml/2006/chart}noMultiLvlLbl")
    for tag in ("tickMarkSkip", "tickLblSkip"):
        e = etree.Element("{http://schemas.openxmlformats.org/drawingml/2006/chart}" + tag)
        e.set("val", str(n))
        if anchor is not None:
            anchor.addprevious(e)
        else:
            cat.append(e)


# ---------------------------------------------------------------- 1 cover
s = page(NAME, "Same water. A flat load. Savings you can verify.", 1,
         f"One simulated cluster chosen as an overloaded example: {EX['n']} pumps on a {int(EX['rating'])} kVA transformer, 60% of farmers following slots. Across 600 clusters the median peak falls from 106% to 75%. Simulation, not field data.")
stat(s, LM, 2.3, 4.6, f"{EX['peak_base']}% → {EX['peak_sync']}%", "peak load, as % of the transformer's rating", RED, 44)
stat(s, LM, 3.85, 4.6, f"{EX['vmin_base']:.2f} → {EX['vmin_sync']:.2f} pu", "lowest voltage on the line (1.00 = nominal)", BLUE, 44)
stat(s, LM, 5.4, 4.6, f"{EX['loss_base']:.1f}% → {EX['loss_sync']:.1f}%", "of pump energy lost in the line", INK, 44)
vline(s, 5.55, 2.2, 6.75)
hours = [f"{int(h):02d}:{int(round((h % 1) * 60)):02d}" for h in EX["hours"]]
cd = CategoryChartData()
cd.categories = hours
cd.add_series("Today: pumps start together", EX["base"])
cd.add_series(f"{NAME}: starts staggered", EX["sync"])
cd.add_series("Transformer rating", [100] * len(hours))
gf = s.shapes.add_chart(XL_CHART_TYPE.LINE, Inches(5.8), Inches(2.15), Inches(6.9), Inches(4.7), cd)
ch = gf.chart
ch.font.size = Pt(11)
ch.font.name = SANS
ch.has_legend = True
ch.legend.position = XL_LEGEND_POSITION.BOTTOM
ch.legend.include_in_layout = False
ch.legend.font.size = Pt(12)
ch.legend.font.color.rgb = INK
for ser, col, wd, dash in zip(ch.plots[0].series, (RED, BLUE, GREY), (3.0, 3.0, 1.25), (None, None, MSO_LINE.DASH)):
    ser.smooth = False
    ser.format.line.color.rgb = col
    ser.format.line.width = Pt(wd)
    if dash:
        ser.format.line.dash_style = dash
    ser.marker.style = None
    from pptx.enum.chart import XL_MARKER_STYLE
    ser.marker.style = XL_MARKER_STYLE.NONE
style_chart_axis(ch.category_axis)
style_chart_axis(ch.value_axis)
ch.value_axis.minimum_scale = 0
ch.value_axis.maximum_scale = 140
ch.value_axis.major_unit = 20
ch.value_axis.tick_labels.number_format = '0"%"'
ch.value_axis.tick_labels.number_format_is_linked = False
ch.value_axis.format.line.fill.background()
tick_skip(ch, 12)
note(s, "Pitch: we give each pump on a transformer a start slot so the load stays flat, without changing the hours any farmer pumps. "
        "The chart is one simulated cluster picked as an overloaded example, so it is more dramatic than the median (median peak 106% -> 75% of rating across 600 clusters). "
        "Source: simulation/levelfield_sim.py, example_cluster.json.")

# ---------------------------------------------------------------- 2 problem
s = page("The Problem", "Power is rationed, so every pump starts the moment it returns.", 2,
         "Sources: [1] Prayas, 2020; [5] IEA / BEE AgDSM page; [3] MSEDCL circular, 31 Jul 2026. Photo: Gannu03, CC BY-SA 4.0, Wikimedia Commons.")
hero(s, LM, 2.1, 5.2, "15–17%",
     "of transformers in farm-heavy rural circles fail every year, and repairs take long. Telangana, 2015–17.", RED, 104)
vline(s, 6.2, 2.2, 6.75)
stat(s, 6.6, 2.25, 6.0, "1.9 crore", "agricultural pump sets in India", BLUE, 44)
stat(s, 6.6, 3.8, 6.0, "8–10 hours", "of farm power a day outside Telangana", BLUE, 44)
stat(s, 6.6, 5.35, 6.0, "₹65,000 cr", "a year in state farm-power subsidy", BLUE, 44)
photo(s, "pump_crop.jpg", LM, 4.45, 5.4, 2.4)
note(s, "Photo: an electric irrigation pump set in a field near Vrindavan, Uttar Pradesh, by Gannu03, CC BY-SA 4.0, Wikimedia Commons. 15-17% is the Telangana agricultural-circle range from DISCOM filings (Prayas 2020). 1.9 crore pumps and Rs 65,000 crore subsidy: IEA AgDSM page. "
        "8-10 hours: Prayas; MSEDCL's July 2026 circular also caps daytime supply at 8 hours.")

# ---------------------------------------------------------------- 3 alignment + innovation
s = page("Fit and Innovation", "How LevelField answers Challenge 01, and what is new.", 3,
         "Figures: simulation (docs/04) and [5] IEA / BEE AgDSM. Novelty claim: we found no pilot that slots individual pumps in a transformer cluster; absence of evidence, not proof. [3] MSEDCL staggers whole feeders.")
goals = [("Cut energy and water use", "Line losses 8.5% → 5.4%; efficient pumps save 30–40%. Water saved is not claimed.", BLUE),
         ("Empower the smallholder", "Voice notes in the local language. No smartphone, no literacy, no upfront cost.", BLUE),
         ("Build climate resilience", "Fewer transformer overloads when heat raises pumping demand.", BLUE),
         ("Cut post-harvest loss", "Not addressed. We focus on irrigation energy.", GREY)]
text(s, LM, 2.15, 7, 0.3, "CHALLENGE 01 GOALS", size=10, bold=True, color=GREY, spacing=60)
for i, (g, d, col) in enumerate(goals):
    yy = 2.55 + i * 1.05
    text(s, LM, yy, 3.0, 0.9, g, size=17, font=SERIF, bold=True, color=col, line=1.0)
    text(s, 3.75, yy, 3.3, 0.95, d, size=13, color=INK, line=1.05)
vline(s, 7.4, 2.2, 6.75)
text(s, 7.8, 2.15, 5, 0.3, "WHAT IS NEW", size=10, bold=True, color=RED, spacing=60)
news = [("Per pump", "Slots inside one transformer cluster, not whole feeders."),
        ("Two limits", "The transformer's rating and the well's recovery time."),
        ("No new kit", "Runs on starters and phones farmers already own."),
        ("Proof built in", "Savings verified at the transformer meter against a control group.")]
for i, (h, d) in enumerate(news):
    yy = 2.55 + i * 1.05
    text(s, 7.8, yy, 4.9, 0.4, h, size=20, font=SERIF, bold=True, color=RED)
    text(s, 7.8, yy + 0.42, 4.9, 0.6, d, size=14, color=INK, line=1.05)
note(s, "Alignment: Challenge 01 asks to reduce energy and water intensity, minimise post-harvest losses, empower the smallholder, and strengthen climate resilience. "
        "We say plainly that post-harvest loss is out of scope. Water savings are not measured in any evidence we found, so none are claimed; rest gaps in slot sessions are a design feature, not a result.")

# ---------------------------------------------------------------- 4 how it works + user journey
s = page("How It Works", "Two stages, and a farmer's day.", 4,
         "Stage 2 swaps same-hp pumps by whole cluster because earlier projects failed when farmers refused smaller pumps [6] Shakti Foundation, 2018, p.24. Voice-first design: [13] PIB telecom survey 2025. Stage 1 inputs: [1], [2].")
steps = [("REGISTER", "Pumps ↔ transformers", BLUE), ("SLOT", "Voice note per pump", BLUE),
         ("SWAP", "Same-hp efficient pumps", RED), ("VERIFY", "Transformer meter vs control", RED)]
bw, gap = 2.6, 0.55
text(s, LM, 2.15, 2 * bw + gap, 0.3, "STAGE 1  ·  NO NEW HARDWARE FOR MOST FARMERS", size=10, bold=True, color=BLUE, spacing=60)
text(s, LM + 2 * (bw + gap), 2.15, 2 * bw + gap, 0.3, "STAGE 2  ·  FINANCED BY THE DISCOM", size=10, bold=True, color=RED, spacing=60)
for i, (a_, b_, col) in enumerate(steps):
    xx = LM + i * (bw + gap)
    rect(s, xx, 2.5, bw, 1.45, fill=WHITE, line=col, lw=2.0)
    text(s, xx, 2.65, bw, 0.5, a_, size=24, font=SERIF, bold=True, color=col, align=PP_ALIGN.CENTER)
    text(s, xx + 0.15, 3.25, bw - 0.3, 0.6, b_, size=15, color=INK, align=PP_ALIGN.CENTER, line=1.05)
    if i < 3:
        arrow(s, xx + bw + 0.05, 3.22, xx + bw + gap - 0.05, 3.22)
hline(s, LM, RM, 4.3, LGREY, 1.0)
text(s, LM, 4.45, 8, 0.3, "A FARMER'S DAY", size=10, bold=True, color=GREY, spacing=60)
day = [("7 pm", "Voice call: your slot is 9:40 to 11:10"), ("9:40", "Pump starts, on time or by GSM starter"),
       ("Midday", "Supply cut? Slots re-pack and are re-sent"), ("Weekly", "Tail-end farmers rotate to early slots")]
cw4 = (RM - LM) / 4
for i, (t_, d_) in enumerate(day):
    xx = LM + i * cw4
    text(s, xx, 4.85, cw4 - 0.2, 0.6, t_, size=28, font=SERIF, bold=True, color=BLUE)
    text(s, xx, 5.5, cw4 - 0.3, 0.9, d_, size=14, color=INK, line=1.05)
    if i:
        vline(s, xx - 0.12, 4.85, 6.35)
note(s, "Stage 1 builds the pump-to-transformer register and the farmer voice channel. Stage 2 swaps whole clusters to BEE 5-star pumps of the same horsepower and verifies the saving at the transformer meter against matched controls. "
        "The farmer-day wording is a draft and needs testing with farmers; wireframes are in docs/03_ux_wireframes.md.")

# ---------------------------------------------------------------- 5 stage 1 results
s = page("Stage 1: Slots", "Simulated, 600 clusters, light use (about 4 hours a day).", 5,
         "Simulation (docs/04), 60% of farmers following slots; reference pump from [2] Prayas, 2021; thermal model per [16] IEEE C57.91. When pumps run most of the window the gain shrinks: about 70 kWh per pump a year at 5.6 hours a day, 15–35 at 6.5 hours or more (planning range 15–190).")
cells = [("58% → 16%", "of clusters overloaded at peak", RED), ("8.5% → 5.4%", "of pump energy lost in the line", BLUE),
         ("−67%", "pump-hours at low voltage", INK), ("66% → 90%", "of pumping under the solar curve", BLUE)]
for i, (big, lab, col) in enumerate(cells):
    cx = LM + (i % 2) * 3.1
    cy = 2.3 + (i // 2) * 1.75
    text(s, cx, cy, 2.9, 0.8, big, size=fit(big, 32, 2.9), font=SERIF, bold=True, color=col, anchor=MSO_ANCHOR.BOTTOM)
    text(s, cx, cy + 0.9, 2.8, 0.7, lab, size=14, color=INK, line=1.05)
hline(s, LM, 6.2, 5.85, LGREY, 1.0)
text(s, LM, 6.05, 5.6, 0.6, [[("≈ 180 kWh", {"font": SERIF, "bold": True, "color": BLUE, "size": 24}),
                              ("  per pump-year at light use; 15–70 when busy", {"size": 13, "color": GREY})]])
vline(s, 6.5, 2.2, 6.75)
text(s, 6.85, 2.15, 5.8, 0.3, "WHERE THE 600 CLUSTERS PEAK  (% OF CLUSTERS)", size=10, bold=True, color=GREY, spacing=50)
cd = CategoryChartData()
cd.categories = [l + ("+" if l == "150" else "") for l in HIST["labels"]]
cd.add_series("Today", HIST["base"])
cd.add_series(NAME, HIST["sync"])
gf = s.shapes.add_chart(XL_CHART_TYPE.COLUMN_CLUSTERED, Inches(6.75), Inches(2.45), Inches(5.95), Inches(3.9), cd)
ch = gf.chart
ch.font.size = Pt(11)
ch.font.name = SANS
ch.has_legend = True
ch.legend.position = XL_LEGEND_POSITION.TOP
ch.legend.include_in_layout = False
ch.legend.font.size = Pt(12)
ch.plots[0].gap_width = 40
ch.plots[0].overlap = 0
for ser, col in zip(ch.plots[0].series, (RED, BLUE)):
    ser.format.fill.solid()
    ser.format.fill.fore_color.rgb = col
style_chart_axis(ch.category_axis, 11)
style_chart_axis(ch.value_axis, 10)
ch.value_axis.minimum_scale = 0
ch.value_axis.maximum_scale = 25
ch.value_axis.major_unit = 5
ch.value_axis.tick_labels.number_format = '0"%"'
ch.value_axis.tick_labels.number_format_is_linked = False
ch.value_axis.format.line.fill.background()
text(s, 6.85, 6.4, 5.8, 0.3, "Peak load as % of transformer rating. Bars right of 100 are overloaded.", size=11, italic=True, color=GREY)
note(s, "Base case from docs/04_simulation_report.md: baseline 58% overloaded, 8.5% loss. At 60% compliance: 16% overloaded, 5.4% loss, "
        "undervoltage pump-hours -67%, solar-coincident pumping 66% -> 90%. Histogram: peak transformer current as % of rating across the 600 simulated clusters (simulation/peak_hist.json). "
        "95% bootstrap interval on the loss cut: 2.9-3.3 points (sampling noise only). Hours sensitivity (docs/04): at 5.6 hours a day, overloaded clusters 62% to 57%, loss cut 1.2 points, 68 kWh per pump-year; at 6.5 hours, 62% to 62%, 27 kWh; at 7.0 hours, 13 kWh. "
        "MSEDCL's 2020 working group gives annual pump hours (about 1,465) but not hours per pumping day, so the real fleet sits somewhere on this range.")

# ---------------------------------------------------------------- 6 stage 2 swap
s = page("Stage 2: Swap", "Efficient pumps already save more than any schedule.", 6,
         "Sources: [5] IEA / BEE AgDSM page (Solapur: 2,209 pumps, 6.1 million kWh a year; 30–40%); [6] Shakti Foundation, 2018, p.28 (cost per pump); tariff ₹3.11–4.00 per kWh from [2]; payback computed.")
hero(s, LM, 2.1, 5.6, "2,760", "kWh saved per pump, per year. Measured in the Solapur pilot of 2,209 pumps.", BLUE, 104)
vline(s, 6.5, 2.2, 6.75)
stat(s, 6.9, 2.25, 5.7, "30–40%", "energy saved by BEE-rated pumps in pilots", BLUE, 44)
stat(s, 6.9, 3.8, 5.7, "₹50–70k", "cost per pump in earlier programmes", INK, 44)
stat(s, 6.9, 5.35, 5.7, "4.5–12.7 yr", "simple payback, so the DISCOM must finance it", RED, 44)
text(s, LM, 4.45, 5.6, 0.3, "KWH SAVED PER PUMP, PER YEAR", size=10, bold=True, color=GREY, spacing=50)
cd = CategoryChartData()
cd.categories = ["Stage 2: swap", "Stage 1: slots"]
cd.add_series("Low case", (1772, 15))
cd.add_series("High case", (2760, 190))
gf = s.shapes.add_chart(XL_CHART_TYPE.BAR_CLUSTERED, Inches(LM - 0.1), Inches(4.7), Inches(5.9), Inches(2.2), cd)
ch = gf.chart
ch.font.size = Pt(12)
ch.font.name = SANS
ch.has_legend = True
ch.legend.position = XL_LEGEND_POSITION.BOTTOM
ch.legend.include_in_layout = False
ch.legend.font.size = Pt(11)
ch.plots[0].gap_width = 45
ch.plots[0].overlap = -5
for ser, col in zip(ch.plots[0].series, (LGREY, BLUE)):
    ser.format.fill.solid()
    ser.format.fill.fore_color.rgb = col
    ser.data_labels.show_value = True
    ser.data_labels.font.size = Pt(11)
    ser.data_labels.number_format = '#,##0'
    ser.data_labels.number_format_is_linked = False
style_chart_axis(ch.category_axis, 12)
ch.value_axis.visible = False
ch.value_axis.minimum_scale = 0
ch.value_axis.maximum_scale = 3300
ch.value_axis.has_major_gridlines = False
note(s, "Why the national programme stalled (Shakti 2018): farmers refused smaller pumps so connected load barely changed; delivery pace did not meet targets; "
        "pump ownership is often split across family members; savings on unmetered pumps are hard to verify. "
        "Our design answers the first and last: same-hp swaps by whole cluster, verified at the transformer meter.")

# ---------------------------------------------------------------- 7 verification chart
s = page("Proof at the Transformer", "No meter on any pump. A control group does the work.", 7,
         "Simulation (docs/07) with assumed noise; difference-in-differences [17]. 24% transformer-level saving; bars show 95% interval half-width in points. Only 42% of transformers are metered [4]. Real noise to be measured in the pilot. Photo: Chu86happychu, CC BY-SA 4.0, Wikimedia Commons.")
hero(s, LM, 2.1, 4.4, "±5 pts", "accuracy of a measured saving with 20 treated and 20 control transformers over 12 months.", BLUE, 96)
vline(s, 5.35, 2.2, 6.75)
cd = CategoryChartData()
cd.categories = ["3 months", "6 months", "12 months"]
cd.add_series("5 + 5 transformers", (16.3, 13.3, 9.8))
cd.add_series("20 + 20", (8.3, 6.8, 5.1))
cd.add_series("50 + 50", (5.3, 4.3, 3.2))
gf = s.shapes.add_chart(XL_CHART_TYPE.COLUMN_CLUSTERED, Inches(5.6), Inches(2.1), Inches(7.1), Inches(4.75), cd)
ch = gf.chart
ch.font.size = Pt(12)
ch.font.name = SANS
ch.has_legend = True
ch.legend.position = XL_LEGEND_POSITION.BOTTOM
ch.legend.include_in_layout = False
ch.legend.font.size = Pt(12)
ch.plots[0].gap_width = 60
ch.plots[0].overlap = -10
for ser, col in zip(ch.plots[0].series, (LGREY, BLUE, INK)):
    ser.format.fill.solid()
    ser.format.fill.fore_color.rgb = col
    ser.data_labels.show_value = True
    ser.data_labels.font.size = Pt(11)
    ser.data_labels.font.color.rgb = INK
    ser.data_labels.number_format = '0'
    ser.data_labels.number_format_is_linked = False
style_chart_axis(ch.category_axis, 13)
style_chart_axis(ch.value_axis, 11)
ch.value_axis.visible = False
ch.value_axis.minimum_scale = 0
photo(s, "transformer_crop.jpg", LM, 4.45, 4.3, 2.4)
note(s, "Photo: a three-phase pole-mounted distribution transformer in a field at Bhoodha Ka Bas, Rajasthan, by Chu86happychu, CC BY-SA 4.0, Wikimedia Commons. simulation/mnv_sim.py. Difference-in-differences on monthly transformer energy against the same calendar months the year before, with matched control transformers. "
        "Savings estimate within 5 points of truth in 97% of runs at 20+20 over 12 months; it widens to +/-10 points if cluster noise doubles. "
        "It does not show that real noise matches the assumption, or that a DISCOM would pay on this basis. Only 42% of transformers are metered.")

# ---------------------------------------------------------------- 8 architecture
s = page("Architecture", "One register. One schedule. One meter.", 8,
         "Tier 2 reuses GSM mobile starters farmers already buy, about ₹3,000–6,000 [12]. Transformer readings come from DISCOM meters where installed [4].")
ROWS = [2.65, 3.95, 5.25]          # three aligned rows
BH = 0.95
text(s, LM, 2.2, 3, 0.3, "FIELD", size=11, bold=True, color=GREY, spacing=60)
text(s, 5.0, 2.2, 3.4, 0.3, NAME.upper(), size=11, bold=True, color=BLUE, spacing=60)
text(s, 10.0, 2.2, 3, 0.3, "DISCOM / STATE", size=11, bold=True, color=GREY, spacing=60)
field = [("Pumps", INK), ("Farmer's phone", BLUE), ("Transformer meter", INK)]
core = ["Register", "Slot optimiser", "Verification ledger"]
disc = [("Overload dashboard", INK), None, ("Savings statement", INK)]
rect(s, 4.95, 2.5, 3.45, 3.85, fill=RGBColor(0xF5, 0xF8, 0xFC), line=BLUE, lw=2.0)
for r, (f, c, d) in zip(ROWS, zip(field, core, disc)):
    rect(s, LM, r, 2.7, BH, fill=WHITE, line=f[1], lw=1.75)
    text(s, LM, r, 2.7, BH, f[0], size=17, font=SERIF, bold=True, color=f[1], align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)
    rect(s, 5.25, r, 2.85, BH, fill=WHITE, line=LGREY, lw=1.0)
    text(s, 5.25, r, 2.85, BH, c, size=16, color=INK, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)
    if d:
        rect(s, 10.0, r, 2.68, BH, fill=WHITE, line=d[1], lw=1.75)
        text(s, 10.0, r, 2.68, BH, d[0], size=17, font=SERIF, bold=True, color=d[1], align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)
ym = [r + BH / 2 for r in ROWS]
arrow(s, LM + 2.7 + 0.05, ym[0], 4.95 - 0.02, ym[0])               # pumps -> register
arrow(s, 4.95 - 0.02, ym[1], LM + 2.7 + 0.05, ym[1], BLUE, 2.25)   # slots -> farmer's phone
arrow(s, LM + 2.7 + 0.05, ym[2], 4.95 - 0.02, ym[2])               # meter -> ledger
arrow(s, 8.4 + 0.02, ym[0], 10.0 - 0.05, ym[0])                    # register -> dashboard
arrow(s, 8.4 + 0.02, ym[2], 10.0 - 0.05, ym[2])                    # ledger -> statement
arrow(s, 11.34, ROWS[2] + BH + 0.05, 11.34, 6.55, RED, 2.5)
text(s, 8.2, 6.6, 4.48, 0.35, [[("₹", {"font": SERIF, "bold": True, "color": RED, "size": 18}), ("  paid on verified net kWh saved", {"size": 14, "color": RED})]], align=PP_ALIGN.RIGHT)
note(s, "Full diagram with data model and control loop: docs/02_architecture.md. Money flow is a proposal: no source confirms a DISCOM would pay on verified transformer-level savings, so the pilot must test it.")

# ---------------------------------------------------------------- 9 impact
s = page("The Impact", "Start with 10 lakh pumps, the scale the national programme itself targeted.", 9,
         "Reference pump 5 hp, 5,905 kWh a year [2]; savings from 30% of that pump to the Solapur measurement [5]; ₹50–70k per pump [6]; CO₂ at 0.71 t/MWh [11] CEA, FY2024–25. Ceiling is an extrapolation.")
cols = [("1.8–2.8", "TWh saved a year", BLUE), ("1.3–2.0", "million tonnes of CO₂ avoided a year", BLUE), ("₹5–7k cr", "capital for the first tranche", INK)]
cw = (RM - LM) / 3
for i, (big, lab, col) in enumerate(cols):
    xx = LM + i * cw
    if i:
        vline(s, xx - 0.15, 2.3, 5.0)
    text(s, xx, 2.4, cw - 0.3, 1.5, big, size=fit(big, 64, cw - 0.3), font=SERIF, bold=True, color=col, anchor=MSO_ANCHOR.BOTTOM)
    text(s, xx, 4.0, cw - 0.5, 0.9, lab, size=16, color=INK)
hline(s, LM, RM, 5.35, LGREY, 1.0)
text(s, LM, 5.6, 12, 0.5, [[("Ceiling: ", {"font": SERIF, "bold": True, "color": RED, "size": 22}),
                             ("34–52 TWh a year if all 1.9 crore pumps were replaced. A ceiling, not a plan.", {"size": 18})]])
note(s, "First tranche: 10 lakh pumps x 1,772-2,760 kWh = 1.8-2.8 TWh; x 0.71 = 1.3-2.0 Mt CO2; capex at Rs 50,000-70,000 per pump = Rs 5,000-7,000 crore. "
        "Baseline: pumps start together, no controlled replacement. See simulation/economics.py. Water saved is not claimed.")

# ---------------------------------------------------------------- 10 roadmap
s = page("The Roadmap", "Prove it on one division before asking anyone to finance it.", 10, None)
ph = [("0–3", "months", "Data", "Pump and transformer records for one division"),
      ("3–6", "months", "Shadow", "Compute slots. Compare with meters"),
      ("6–12", "months", "Pilot", "50–100 transformers with a control group"),
      ("12–36", "months", "Scale", "Finance one tranche. Verify. Second state")]
hline(s, LM + 0.6, RM - 0.6, 3.2, INK, 2.0)
cw = (RM - LM) / 4
for i, (a, u, name, d) in enumerate(ph):
    cx = LM + cw * i + cw / 2
    col = BLUE if i < 3 else RED
    rect(s, cx - 0.17, 3.03, 0.34, 0.34, fill=col, shape=MSO_SHAPE.OVAL)
    text(s, cx - cw / 2 + 0.1, 3.7, cw - 0.2, 0.9, a, size=44, font=SERIF, bold=True, color=col, align=PP_ALIGN.CENTER)
    text(s, cx - cw / 2 + 0.1, 4.55, cw - 0.2, 0.3, u.upper(), size=11, bold=True, color=GREY, align=PP_ALIGN.CENTER, spacing=60)
    text(s, cx - cw / 2 + 0.1, 5.0, cw - 0.2, 0.5, name, size=22, font=SERIF, bold=True, color=INK, align=PP_ALIGN.CENTER)
    text(s, cx - cw / 2 + 0.2, 5.55, cw - 0.4, 1.0, d, size=14, color=GREY, align=PP_ALIGN.CENTER, line=1.05)
note(s, "Start in Maharashtra: about 20% of India's electric pumps, 8-hour daytime windows already staggered by feeder, solar feeders operating. Then Telangana and Andhra Pradesh. "
        "The single most valuable early document is a letter of intent from one DISCOM division for data access.")

# ---------------------------------------------------------------- 11 limits
s = page("Honest Limits", "What we have not proven, and how the pilot will.", 11,
         "Sources: [4] Prayas / CEA metering, 2025; [14] Mercom, 2025 (moisture-ingress headline); [15] ThePrint (Punjab scheme). Full register and references are in the project folder.")
cols = [("Simulated", "No field data yet. Assumptions are listed and tested in sensitivity runs.", BLUE),
        ("4.5–12.7 yr", "payback on a replaced pump. Needs a DISCOM or state to finance it.", RED),
        ("42%", "of transformers are metered. Verification needs metered clusters or added meters.", INK)]
cw = (RM - LM) / 3
for i, (big, lab, col) in enumerate(cols):
    xx = LM + i * cw
    if i:
        vline(s, xx - 0.15, 2.3, 5.1)
    text(s, xx, 2.4, cw - 0.3, 1.2, big, size=fit(big, 48, cw - 0.3), font=SERIF, bold=True, color=col, anchor=MSO_ANCHOR.BOTTOM)
    text(s, xx, 3.75, cw - 0.5, 1.4, lab, size=16, color=INK, line=1.1)
hline(s, LM, RM, 5.35, LGREY, 1.0)
text(s, LM, 5.6, 12, 0.5, [[("Not claimed: ", {"font": SERIF, "bold": True, "color": RED, "size": 22}),
                             ("water saved, yield gains, or fewer transformer failures.", {"size": 18})]])
note(s, "Peak season shrinks the Stage 1 gain. Farmers have refused pump swaps before (co-owners, old pump surrender). Rebound pumping could raise groundwater use; paying on net kWh removes the incentive. "
        "Failure avoidance depends on an overload share of failures that no source we found establishes (one report headline blames moisture ingress for 90%).")

# ---------------------------------------------------------------- 12 team and sources
s = page("Team and Sources", "Four people. Every number traced.", 12, None)
members = ["Harsh Kumar", "Aniket Gupta", "Shreyashi Binod Kumar", "Abhishek Jha"]
cw = (RM - LM - 0.6) / 4
for i, m in enumerate(members):
    xx = LM + i * (cw + 0.2)
    rect(s, xx, 2.2, cw, 1.35, fill=WHITE, line=LGREY, lw=1.25)
    rect(s, xx + 0.2, 2.45, 0.8, 0.8, fill=RGBColor(0xF2, 0xF2, 0xF2), shape=MSO_SHAPE.OVAL)
    initials = "".join(w[0] for w in m.split()[:2])
    text(s, xx + 0.2, 2.45, 0.8, 0.8, initials, size=18, font=SERIF, bold=True, color=BLUE, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)
    text(s, xx + 1.1, 2.2, cw - 1.2, 1.35, m, size=15, font=SERIF, bold=True, color=INK, anchor=MSO_ANCHOR.MIDDLE, line=1.0)
hline(s, LM, RM, 3.8, LGREY, 1.0)
text(s, LM, 3.95, 12, 0.3, "SOURCES  ·  FULL LIST WITH LINKS AND CONFIDENCE IN docs/08_research_and_references.md", size=10, bold=True, color=BLUE, spacing=60)
refs_l = ["[1] Prayas, 24x7 farm supply: lessons from Telangana, Apr 2020",
          "[2] Prayas, Agriculture solar feeders in Maharashtra, Apr 2021",
          "[3] MSEDCL circular on 8-hour daytime supply, 31 Jul 2026",
          "[4] Prayas, Metering the progress (CEA data), Jan 2025",
          "[5] IEA policies database, AgDSM programme (BEE)",
          "[6] Shakti Foundation, Agriculture DSM: new delivery mechanisms, 2018",
          "[7] T&D India, EESL AgDSM interview, 2018",
          "[8] Down To Earth, PM-KUSUM 2.0 and rural grids"]
refs_r = ["[9] 6th Minor Irrigation Census 2017-18 (summary, Vajiram & Ravi)",
          "[10] IndiaSpend, agriculture's share of electricity, 2011-12",
          "[11] CEA, CO2 Baseline Database v21.0, FY2024-25",
          "[12] IndiaMART listings, GSM pump controllers",
          "[13] PIB, Comprehensive Modular Survey: Telecom 2025",
          "[14] Mercom India, DT failures, Nov 2025 (headline only)",
          "[15] ThePrint, Punjab Paani Bachao Paise Kamao",
          "[16] IEEE C57.91 loading guide  ·  [17] difference-in-differences"]
text(s, LM, 4.35, 5.9, 2.5, refs_l, size=11, color=INK, line=1.15)
text(s, 6.85, 4.35, 5.9, 2.5, refs_r, size=11, color=INK, line=1.15)

out = os.path.join(HERE, f"{NAME}_deck.pptx")
prs.save(out)
print("saved", out, len(prs.slides._sldIdLst), "slides")
