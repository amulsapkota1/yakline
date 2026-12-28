local preview=workspace:FindFirstChild("StudioPreview")
if preview then preview:Destroy() end
local players=game:GetService("Players")
players.CharacterAutoLoads=false
local storage=game:GetService("ReplicatedStorage")
local event=storage:WaitForChild("Ride")
local rules=require(storage:WaitForChild("Rules"))
local route=require(storage:WaitForChild("Route"))
local runs={}
local function join(p)
 if runs[p] then return end
 local r=rules.new()
 r.at=workspace:GetServerTimeNow()
 r.last=0
 runs[p]=r
 local board=Instance.new("Folder")
 board.Name="leaderstats"
 for _,name in ipairs({"Coins","Trips","Pets"}) do
  local n=Instance.new("IntValue")
  n.Name=name
  n.Parent=board
 end
 board.Parent=p
end
players.PlayerAdded:Connect(join)
for _,p in ipairs(players:GetPlayers()) do join(p) end
players.PlayerRemoving:Connect(function(p) runs[p]=nil end)
local function publish(p,r)
 local board=p:FindFirstChild("leaderstats")
 if board then
  board.Coins.Value=r.coins
  board.Trips.Value=r.trips
  board.Pets.Value=r.owned
 end
 event:FireClient(p,r)
end
local function advance(p,r,t)
 while r.state=="run" and t>=r.at+rules.period(r,route) do
  r.at=r.at+rules.period(r,route)
  rules.advance(r,route)
  publish(p,r)
 end
end
event.OnServerEvent:Connect(function(p,c)
 local r=runs[p]
 if not r then return end
 local t=workspace:GetServerTimeNow()
 if c=="sync" then
  if not r.sync or t-r.sync>1 then r.sync=t publish(p,r) end
  return
 end
 if t-r.last<.055 then return end
 r.last=t
 advance(p,r,t)
 if rules.command(r,c,t) then publish(p,r) end
end)
game:GetService("RunService").Heartbeat:Connect(function()
 local t=workspace:GetServerTimeNow()
 for p,r in pairs(runs) do advance(p,r,t) end
end)
