local R=dofile("src/Rules.luau")
local route=dofile("src/Route.luau")
local path="333232123232322322123232322212123232321222323221"
assert(loadfile("src/Course.server.luau"))
for _,home in ipairs({false,true}) do
 local eggs,coins=0,0
 for i=1,48 do
  local lane,kind=R.reward(route,i,home)
  if lane then
   assert(R.tile(route,i,lane,home)==".")
   if kind=="egg" then eggs=eggs+1 else coins=coins+1 end
  end
 end
 assert(eggs==3 and coins==33)
end
local function testRide(r,show)
 local back=r.home
 for i=1,48 do
  local lane=tonumber(path:sub(i,i))
  if back then lane=4-lane end
  assert(math.abs(r.lane-lane)<=1)
  if lane~=r.lane then assert(R.command(r,lane-r.lane,i)) end
  if back and i==10 then
   assert(R.command(r,"rest",i))
   assert(not R.command(r,"hatch",i))
   assert(R.command(r,"resume",i+3))
   assert(not R.command(r,"rest",i+4))
  end
  R.advance(r,route)
  if show then show(r) end
 end
 assert(r.bells==12 and r.spent==0)
end
for _,load in ipairs({"Salt","Silk"}) do
 local r=R.new()
 assert(R.command(r,"hatch",0) and r.pet==1 and r.eggs==0)
 assert(not R.command(r,"hatch",0))
 assert(R.command(r,"start",1))
 assert(not R.command(r,"Silk",1))
 testRide(r)
 assert(r.state=="market" and not R.command(r,"start",51))
 assert(R.command(r,load,52))
 testRide(r)
 assert(r.state=="won" and r.trips==1 and r.earned==(load=="Silk" and 76 or 60))
 local balance=r.coins
 R.advance(r,route)
 assert(r.coins==balance and r.trips==1)
end
local r=R.new()
R.command(r,"start",0)
R.command(r,-1,1)
for i=1,4 do R.advance(r,route) end
assert(r.state=="lost" and r.row==4)
assert(R.command(r,"start",10))
r.lane=3
for i=1,6 do R.advance(r,route) end
assert(r.spent==1 and r.bells==0)
r.state="ready"
r.coins=50 r.eggs=3
for i=1,3 do assert(R.command(r,"hatch",1)) end
assert(r.coins==0 and r.pet==3 and not R.command(r,"hatch",1))
assert(R.command(r,"pet",1) and r.pet==1)
print("PASS 96 rows, both cargoes, shrine, repairs, retries, pet prices, reward placement")
-- Lightweight test doubles for hierarchy, transforms and UI callbacks.
local all={}
local methods={}
function methods:GetChildren()
 local t={}
 for _,o in ipairs(all) do if o.Parent==self then table.insert(t,o) end end
 return t
end
function methods:WaitForChild(k) return self[k] or k end
function methods:Connect(f) self.callback=f end
function methods:FireServer() end
function methods:Destroy() self.Parent=nil end
function methods:ClearAllChildren() for _,o in ipairs(self:GetChildren()) do o:Destroy() end end
function methods:PivotTo(cf) self.pivot=cf end
function methods:GetServerTimeNow() return 1 end
function methods:Clone()
 local copy=Instance.new(self.ClassName)
 for k,v in pairs(self) do copy[k]=v end
 for _,o in ipairs(self:GetChildren()) do
  local child=o:Clone()
  child.Parent=copy
  if self.PrimaryPart==o then copy.PrimaryPart=child end
 end
 return copy
end
local mt={__index=methods}
local function event() return setmetatable({},mt) end
Instance={new=function(c)
 local o=setmetatable({ClassName=c,Activated=event()},mt)
 table.insert(all,o)
 return o
end}
local function vec(x,y,z) return setmetatable({X=x,Y=y,Z=z},{__mul=function(v,n)return vec(v.X*n,v.Y*n,v.Z*n)end}) end
task={spawn=function() end}
Vector3={new=vec} Vector2=Vector3 UDim2={fromScale=vec} UDim=Vector3
CFrame={new=function(x,y,z) return setmetatable(vec(x,y,z),{__mul=function(a,b) a.angle=b.Z return a end}) end,Angles=vec,lookAt=vec}
Color3={fromHex=function(h) return {ToHex=function()return h end} end}
Enum=setmetatable({},{__index=function()return setmetatable({},{__index=function(_,k)return k end}) end})
math.clamp=function(n,a,b)return math.min(b,math.max(n,a))end
local remote=event()
remote.OnClientEvent=event()
local storage=event()
storage.Ride=remote
local services={Players={LocalPlayer=event()},ReplicatedStorage=storage,Lighting={},UserInputService={InputBegan=event()},RunService={RenderStepped=event()}}
game={GetService=function(_,k)return services[k] end}
workspace=event()
workspace.CurrentCamera={ViewportSize=vec(800,500)}
require=function(k)return ({Route=route,Rules=R})[k] end
dofile("src/Yakline.client.luau")
local output=assert(io.open("preview.tsv","w"))
local count=0
for _,o in ipairs(all) do
 if o.ClassName=="Part" and o.Transparency~=1 then
  local p,q=o.CFrame,o.Size
  output:write(table.concat({p.X,p.Y,p.Z,p.angle,q.X,q.Y,q.Z,o.Color:ToHex(),o.Shape or "Block",o.Material},"\t"),"\n")
  count=count+1
 end
end
output:close()
assert(count>500)
local function show(state)
 local data={}
 for k,v in pairs(state) do data[k]=v end
 remote.OnClientEvent.callback(data)
 services.RunService.RenderStepped.callback(.016)
end
r=R.new()
show(r)
R.command(r,"hatch",0) show(r)
R.command(r,"start",0) show(r)
testRide(r,show)
R.command(r,"Silk",51) show(r)
testRide(r,show)
print("PASS simulated client updates and scene parts",count)
-- Exercise actual remote dispatch with two independent leaderboard owners.
local players=event()
services.Players=players
players.PlayerAdded=event()
players.PlayerRemoving=event()
function players:GetPlayers()return {} end
services.RunService.Heartbeat=event()
remote.OnServerEvent=event()
local clock=100
function workspace:GetServerTimeNow() return clock end
function workspace:FindFirstChild()return nil end
local states={}
function remote:FireClient(p,r)states[p]=r end
local function makePlayer()
 local p=event()
 function p:FindFirstChild(k)
  for _,o in ipairs(self:GetChildren())do
   if o.Name==k then
    for _,n in ipairs(o:GetChildren())do o[n.Name]=n end
    return o
   end
  end
 end
 players.PlayerAdded.callback(p)
 remote.OnServerEvent.callback(p,"sync")
 return p
end
dofile("src/Course.server.luau")
local a,b=makePlayer(),makePlayer()
local send=remote.OnServerEvent.callback
send(a,"hatch")
send(a,"start")
assert(states[a].state=="ready" and states[a].pet==1 and states[b].pet==0)
clock=101 send(a,"start")
clock=102 send(a,"pause")
assert(states[a].state=="paused" and states[a].row==1)
clock=140 services.RunService.Heartbeat.callback()
assert(states[a].row==1 and states[b].row==0)
send(a,"resume")
clock=142 services.RunService.Heartbeat.callback()
assert(states[a].row==3 and a:FindFirstChild("leaderstats").Pets.Value==1)
players.PlayerRemoving.callback(a)
print("PASS simulated server dispatch, rate limits, pause and player isolation")
