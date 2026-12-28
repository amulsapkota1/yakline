-- No Roblox services. Only the server advances these states.
local R={}
R.pets={"Red panda","Snow cub","Cloud yak"}
R.prices={0,15,35}
function R.new()
 return {state="ready",lane=2,row=0,bells=0,spent=0,coins=0,eggs=1,owned=0,
  pet=0,trips=0,home=false,load="Rice",bank=0,rested=false,serial=0,event="",earned=0}
end
function R.period(r,route)
 local speeds=r.home and {1.16,1.44,1.72} or route.speeds
 local pace=speeds[math.min(3,1+math.floor(r.row/16))]
 if r.rested and r.row>=13 and r.row<29 then pace=pace*.8 end
 return 1/pace
end
function R.tile(route,row,lane,home)
 local line=route.rows[row] or "..."
 local j=home and 4-lane or lane
 return line:sub(j,j)
end
-- One reward lane per non-bell row. Never place pickups inside a gap.
function R.reward(route,row,home)
 if row<1 or row>#route.rows or route.rows[row]:find("B") then return end
 for k=0,2 do
  local j=(row*7+math.floor(row/5)+k)%3+1
  if R.tile(route,row,j,false)=="." then
   local egg=row==8 or row==24 or row==40
   return home and 4-j or j,egg and "egg" or "coin"
  end
 end
end
function R.canRest(r)
 return r.state=="run" and r.home and not r.rested and r.row>=8 and r.row<=12
end
function R.command(r,c,t)
 local state=r.state
 if state=="run" then
  if c==1 or c==-1 then r.lane=math.max(1,math.min(3,r.lane+c))
  elseif c=="pause" or (c=="rest" and R.canRest(r)) then
   r.state="paused"
   r.frozen=t
   if c=="rest" then r.rested=true end
  else return false end
 elseif state=="paused" then
  if c~="resume" then return false end
  r.at=r.at+t-r.frozen
  r.state="run"
 elseif c=="hatch" then
  local price=R.prices[r.owned+1]
  if not price or r.eggs<1 or r.coins<price then return false end
  r.coins=r.coins-price
  r.eggs=r.eggs-1
  r.owned=r.owned+1
  r.pet=r.owned
 elseif c=="pet" and r.owned>1 then
  r.pet=r.pet%r.owned+1
 else
  if state=="market" then
   if c~="Salt" and c~="Silk" then return false end
   r.load=c
   r.home=true
  elseif c~="start" then return false
  elseif state=="won" then
   r.home=false
   r.bank=0
   r.load="Rice"
  end
  r.state="run"
  r.at=t
  r.lane,r.row,r.bells,r.spent=2,0,0,0
  r.serial=r.serial+1
  r.rested=false
  r.event=""
 end
 return true
end
function R.advance(r,route)
 if r.state~="run" then return end
 r.row=r.row+1
 local tile=R.tile(route,r.row,r.lane,r.home)
 local lane,kind=R.reward(route,r.row,r.home)
 r.event=""
 if tile=="B" then
  r.bells=r.bells+1
  r.event="+1 bell"
 elseif tile=="X" then
  if r.bells==0 then r.state="lost" return end
  r.bells=r.bells-1
  r.spent=r.spent+1
  r.event="Gap fixed • -1 bell"
 elseif lane==r.lane then
  if kind=="egg" then
   if r.owned==3 then r.coins=r.coins+5 r.event="+5 coins"
   else r.eggs=r.eggs+1 r.event="+1 egg" end
  else
   local amount=r.pet>0 and 2 or 1
   r.coins=r.coins+amount
   r.event="+"..amount.." coins"
  end
 end
 if r.row==#route.rows then
  if r.home then
   local sale=r.load=="Salt" and 36 or math.max(0,52-9*r.spent)
   r.earned=sale+r.bank+r.bells
   r.coins=r.coins+r.earned
   r.trips=r.trips+1
   r.state="won"
  else
   r.bank=r.bells
   r.state="market"
  end
 end
end
return R
