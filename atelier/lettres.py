"""Extrait les contours des lettres du titre (police Anybody, OFL) pour les extruder en 3D."""
import json, sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
source, sortie = sys.argv[1:3]
resultat = {}
for nom, largeur in (('large', 132), ('etroit', 74)):
    police = instantiateVariableFont(TTFont(source), {'wdth': largeur, 'wght': 860})
    glyphes, table = police.getGlyphSet(), police.getBestCmap()
    lettres = {}
    for c in sorted(set('JULESREYMOND')):
        stylo = DecomposingRecordingPen(glyphes)
        glyphes[table[ord(c)]].draw(stylo)
        lettres[c] = {'a': glyphes[table[ord(c)]].width, 'c': [[o[0], [list(p) for p in pts if p]] for o, pts in stylo.value]}
    resultat[nom] = {'em': police['head'].unitsPerEm, 'lettres': lettres}
json.dump(resultat, open(sortie, 'w'), separators=(',', ':'))
