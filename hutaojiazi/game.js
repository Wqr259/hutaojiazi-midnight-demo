export function makeGame(){
  return {phase:'stage',chapter:'接通舞台',hint:'向右跳上金销，按住空格起跳，在高处按 J 下砸。',
    update(contact){if(contact?.id==='pin' && contact.stomp)this.phase='complete';}};
}
