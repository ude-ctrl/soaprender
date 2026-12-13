// Generic local course repository. No imports of concrete catalogs or browser globals.
export class CourseStorage<T> {
  private db?:Promise<IDBDatabase>;
  constructor(private readonly factory:IDBFactory,private readonly name:string,private readonly initial:()=>T,private readonly validate:(v:unknown)=>T){}
  private open(){
    return this.db??=new Promise((resolve,reject)=>{
      const req=this.factory.open(this.name,1);
      req.onupgradeneeded=()=>req.result.createObjectStore('records');
      req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>{db.close();this.db=undefined};resolve(db)};
      req.onerror=()=>{this.db=undefined;reject(req.error)};
    });
  }
  async transact(change?:(state:T)=>T):Promise<T>{
    const db=await this.open();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('records',change?'readwrite':'readonly'), store=tx.objectStore('records'), req=store.get('history');
      let next:T, error:unknown;
      req.onsuccess=()=>{try{const current=req.result===undefined?this.initial():this.validate(req.result);next=change?this.validate(change(current)):current;if(change)store.put(next,'history')}catch(e){error=e;tx.abort()}};
      tx.oncomplete=()=>resolve(next);tx.onabort=()=>reject(error??tx.error);
    });
  }
}
