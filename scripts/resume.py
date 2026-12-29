"""Build the one-page PDFs from the same data used by the portfolio."""
import json
import subprocess
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parent.parent
SCRIPT = """
import {person,github,summary,experience,education} from './src/data/profile.ts'
import {layers} from './src/data/stack.ts'
import {featured} from './src/data/projects.ts'
console.log(JSON.stringify({person,github,summary,experience,education,layers,featured}))
"""
INK, GRAY, VIOLET = '#161622', '#373a4c', '#5b34ad'
NORMAL, BOLD = 'Helvetica', 'Helvetica-Bold'


def load_data():
    return json.loads(subprocess.check_output(
        ['node', '--experimental-strip-types', '--input-type=module', '-e', SCRIPT], cwd=ROOT
    ))


def make_pdf(data, lang):
    profile = data['person']
    experience = data['experience']
    current, internship = experience['current'], experience['internship']
    out = ROOT / 'public' / profile['resume'][lang]
    pdf = canvas.Canvas(str(out), pagesize=A4, pageCompression=1, invariant=1,
                        lang='pt-BR' if lang == 'pt' else 'en')
    pdf.setTitle(profile['name'] + ' - ' + profile['role'][lang])
    pdf.setAuthor(profile['name'])
    width, height = A4
    left, right = 42, width - 42
    pt = lang == 'pt'

    def text(y, value, font=NORMAL, size=10.6, color=GRAY, x=left):
        end = x + pdf.stringWidth(value, font, size)
        if end > right + .01:
            raise ValueError(f'Line exceeds the page width: {value}')
        pdf.setFillColor(colors.HexColor(color))
        pdf.setFont(font, size)
        pdf.drawString(x, height - y, value)
        return end

    def rule(y, start=left, color='#dddce7', weight=.7):
        pdf.setLineWidth(weight)
        pdf.setStrokeColor(colors.HexColor(color))
        pdf.line(start, height - y, right, height - y)

    def heading(y, title):
        end = text(y, title, BOLD, 13.5, VIOLET)
        rule(y - 4, end + 13)
        return y + 24

    def pair(y, title, detail, size=11.3, color=INK):
        end = text(y, title, BOLD, size, color)
        x = right - pdf.stringWidth(detail, NORMAL, 10.4)
        if end + 9 > x:
            raise ValueError(f'Overlapping labels: {title}, {detail}')
        text(y, detail, size=10.4, x=x)

    def link(y, label, url, x=left):
        end = text(y, label, NORMAL, 10.4, VIOLET, x)
        pdf.linkURL(url, (x, height-y-3, end, height-y+11), relative=0)
        return end

    def paragraph(y, value, x=left):
        for line in simpleSplit(value, NORMAL, 10.6, right - x):
            text(y, line, x=x)
            y += 15
        return y

    rule(35, color=VIOLET, weight=2.5)
    text(73, profile['name'], BOLD, 27, INK)
    pair(98, profile['role'][lang], profile['city'][lang], 14, VIOLET)
    end = link(120, data['github'].removeprefix('https://'), data['github'])
    link(120, profile['linkedin'].removeprefix('https://'), profile['linkedin'], end + 22)
    y = 153
    if profile['email']:
        link(137, profile['email'], 'mailto:' + profile['email'])
        y += 17
    y = heading(y, 'Perfil profissional' if pt else 'Profile')
    y = paragraph(y, data['summary'][lang])
    y = heading(y + 18, 'Experiência profissional' if pt else 'Professional experience')
    text(y, experience['company'], BOLD, 12.5, INK)
    pair(y + 20, current['title'][lang], current['date'][lang])
    y += 40
    for item in current['work']:
        text(y, '•', BOLD, 11, VIOLET)
        y = paragraph(y, item[lang], left + 14) + 4
    pair(y + 7, internship['title'][lang], internship['date'][lang])
    y = paragraph(y + 26, internship['achievement'][lang])
    y = heading(y + 18, 'Formação' if pt else 'Education')
    for item in data['education']:
        pair(y, item['course'][lang], item['status'][lang])
        text(y + 16, item['school'])
        y += 42
    y = heading(y + 9, 'Competências técnicas' if pt else 'Technical skills')
    for layer in data['layers']:
        text(y, layer['title'][lang], BOLD, 10.5, INK)
        tools = ', '.join(tool['name'] for tool in layer['tools'])
        y = paragraph(y, tools, left + 164) + 5
    y = heading(y + 12, 'Projetos pessoais' if pt else 'Personal projects')
    for project in data['featured']:
        url = data['github'] + '/' + project['repo']
        end = link(y, project['title'][lang], url)
        x = max(end + 11, left + 124)
        y = paragraph(y, project['description'][lang], x)
        text(y, ', '.join(project['stack']), size=9.6, color='#515775', x=x)
        y += 23
    if y - 23 > height - 34:
        raise ValueError('Content exceeds the page. Review the text and spacing.')
    pdf.showPage()
    pdf.save()
    print(f'{out.name} ({height - y + 23:.0f} pt free)')


if __name__ == '__main__':
    data = load_data()
    for language in ('pt', 'en'):
        make_pdf(data, language)
