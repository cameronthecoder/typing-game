const WORDS = `about above across after again air almost along always animal answer around
autumn away back bread because become before begin behind below better between bird black
book both bring brother build called carry change child circle city clear close cloud cold
color common corner country cover cross dark decide deep different door draw dream early
earth easy engine enough even every family far farm field figure final find fire first
floor follow food forest form found friend front garden gentle give glass gold good grand
great green ground group grow half hand happy hard head hear heart heavy help high hold
home horse hour house hundred idea island just keep kind kitchen know land large last
later laugh learn leave letter light line listen little long look machine make many map
measure middle might minute money month moon morning mother mountain move music name near
never night north nothing notice number ocean often open orange order other paper part
pattern people picture piece place plain plant point possible pretty problem pull quick
quiet rain reach ready real remember rest river road rock room round said sail same
school science season second sentence seven shape ship short should simple size sleep slow
small snow soft some song sound south space spell spring stand star start still stone
story street strong summer sun sure table take teach thank thing think thought thousand
through time together told town travel tree true turn under until usual valley very voice
wait walk warm watch water wave weather week west wheel where while white whole window
winter wish wonder wood word work world write yellow young`.split(/\s+/)

export function randomWords(count) {
  const pool = [...WORDS]
  return Array.from({ length: count }, () =>
    pool.splice(Math.floor(Math.random() * pool.length), 1)[0],
  )
}
