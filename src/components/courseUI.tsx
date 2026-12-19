import { createContext, useContext, type ComponentType } from 'react';
import { catalog as original, curriculum as catalog } from '../content/catalog';
import { getStudyIndex } from '../content/studyIndex';
import { editionKey } from '../store/experiment';
import { Cartography, Contours } from './EditorialArt';

type CourseCatalog = { archive?:ReadonlyMap<string,{kind:string; unit:{topico_id:string}}> } & Pick<typeof catalog, 'disciplines' | 'items' | 'units'> & {
  bundle: Pick<typeof catalog.bundle, 'unidades' | 'resumo_cobertura'>;
};
export type CourseUI = {
  catalog: CourseCatalog;
  name: string;
  pedagogy?: boolean;
  Art: ComponentType<{className?: string}>;
  RailArt: ComponentType;
  index: typeof getStudyIndex;
  key: typeof editionKey;
  media?: (url: string) => string | undefined;
  reset?: (unitId: string) => Promise<boolean>;
  vfCount?: (unitId: string) => number;
};
const geographical: CourseUI = {catalog:import.meta.env.VITE_PEDAGOGY ? catalog : {...catalog, archive:original.items}, name:'Professor de Geografia', Art:Cartography, RailArt:Contours, index:getStudyIndex, key:editionKey};
export const CourseUIContext = createContext<CourseUI>(geographical);
export const useCourseUI = () => useContext(CourseUIContext);
