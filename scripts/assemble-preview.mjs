// Private preview only; GitHub Pages keeps its existing build and root.
import {cpSync,copyFileSync,rmSync} from 'node:fs';
rmSync('dist-pedagogy/geografia',{force:true,recursive:true});
cpSync('dist-experiment','dist-pedagogy/geografia',{recursive:true});
copyFileSync('dist-pedagogy/pedagogy.html','dist-pedagogy/index.html');
