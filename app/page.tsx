'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  Trophy, 
  Gift, 
  Gamepad2, 
  UserPlus,
  Shuffle,
  Star
} from 'lucide-react';

type View = 'home' | 'groups' | 'scoring' | 'lottery' | 'games' | 'members';

interface TeamMember {
  id: string;
  name: string;
  avatar?: string;
  points: number;
  group?: string;
}

interface Group {
  id: string;
  name: string;
  members: TeamMember[];
  totalPoints: number;
  color: string;
}

export default function TeamBuildingManager() {
  const [currentView, setCurrentView] = useState<View>('home');
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [newMemberName, setNewMemberName] = useState('');
  const [lotteryResult, setLotteryResult] = useState<TeamMember | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [gameResult, setGameResult] = useState<string>('');

  const groupColors = [
    'bg-gradient-to-br from-blue-500 to-blue-600',
    'bg-gradient-to-br from-green-500 to-green-600',
    'bg-gradient-to-br from-purple-500 to-purple-600',
    'bg-gradient-to-br from-orange-500 to-orange-600',
    'bg-gradient-to-br from-pink-500 to-pink-600',
    'bg-gradient-to-br from-indigo-500 to-indigo-600',
  ];

  const addMember = () => {
    if (newMemberName.trim()) {
      const newMember: TeamMember = {
        id: Date.now().toString(),
        name: newMemberName.trim(),
        points: 0,
      };
      setMembers([...members, newMember]);
      setNewMemberName('');
    }
  };

  const autoGrouping = (groupCount: number) => {
    if (members.length === 0) return;
    
    const shuffled = [...members].sort(() => Math.random() - 0.5);
    const newGroups: Group[] = [];
    
    for (let i = 0; i < groupCount; i++) {
      newGroups.push({
        id: `group-${i + 1}`,
        name: `第${i + 1}组`,
        members: [],
        totalPoints: 0,
        color: groupColors[i % groupColors.length],
      });
    }
    
    shuffled.forEach((member, index) => {
      const groupIndex = index % groupCount;
      newGroups[groupIndex].members.push({...member, group: newGroups[groupIndex].id});
    });
    
    setGroups(newGroups);
    
    // Update members with group assignments
    const updatedMembers = members.map(member => {
      const group = newGroups.find(g => g.members.some(m => m.id === member.id));
      return {...member, group: group?.id};
    });
    setMembers(updatedMembers);
  };

  const addPoints = (groupId: string, points: number) => {
    setGroups(groups.map(group => 
      group.id === groupId 
        ? {...group, totalPoints: Math.max(0, group.totalPoints + points)}
        : group
    ));
  };

  const navigationItems = [
    { id: 'home', label: '首页', icon: Users },
    { id: 'members', label: '成员管理', icon: UserPlus },
    { id: 'groups', label: '自动分组', icon: Shuffle },
    { id: 'scoring', label: '记分系统', icon: Trophy },
    { id: 'lottery', label: '抽奖活动', icon: Gift },
    { id: 'games', label: '小游戏', icon: Gamepad2 },
  ];

  const renderMemberManagement = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">添加成员</h2>
        <div className="flex gap-3">
          <input
            type="text"
            value={newMemberName}
            onChange={(e) => setNewMemberName(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addMember()}
            placeholder="输入成员姓名"
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            onClick={addMember}
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            添加
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">成员列表 ({members.length}人)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {members.map((member) => (
            <motion.div
              key={member.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 border rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                  {member.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-semibold">{member.name}</h3>
                  <p className="text-sm text-gray-600">{member.points} 积分</p>
                  {member.group && (
                    <p className="text-xs text-blue-600">
                      {groups.find(g => g.id === member.group)?.name}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );

  const renderGrouping = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">自动分组</h2>
        <div className="flex gap-3 mb-6">
          {[2, 3, 4, 5, 6].map((count) => (
            <button
              key={count}
              onClick={() => autoGrouping(count)}
              disabled={members.length < count}
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-300 transition-colors"
            >
              分{count}组
            </button>
          ))}
        </div>
        
        {groups.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {groups.map((group) => (
              <motion.div
                key={group.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`${group.color} rounded-xl p-6 text-white`}
              >
                <h3 className="text-xl font-bold mb-3">{group.name}</h3>
                <p className="mb-3">总积分: {group.totalPoints}</p>
                <div className="space-y-2">
                  {group.members.map((member) => (
                    <div key={member.id} className="bg-white/20 rounded-lg p-2">
                      <span className="font-medium">{member.name}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );

  const renderScoring = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">记分系统</h2>
        {groups.length === 0 ? (
          <p className="text-gray-600">请先进行分组</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {groups.map((group) => (
              <div key={group.id} className="border rounded-xl p-4">
                <div className={`${group.color} rounded-lg p-4 mb-4 text-white`}>
                  <h3 className="text-xl font-bold">{group.name}</h3>
                  <p className="text-2xl font-bold">{group.totalPoints} 分</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => addPoints(group.id, 10)}
                    className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600"
                  >
                    +10
                  </button>
                  <button
                    onClick={() => addPoints(group.id, 5)}
                    className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                  >
                    +5
                  </button>
                  <button
                    onClick={() => addPoints(group.id, 1)}
                    className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600"
                  >
                    +1
                  </button>
                  <button
                    onClick={() => addPoints(group.id, -5)}
                    className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                  >
                    -5
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );

  const drawLottery = () => {
    if (members.length === 0) return;
    
    setIsSpinning(true);
    setLotteryResult(null);
    
    setTimeout(() => {
      const winner = members[Math.floor(Math.random() * members.length)];
      setLotteryResult(winner);
      setIsSpinning(false);
    }, 2000);
  };

  const renderLottery = () => {

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">🎉 抽奖活动</h2>
          
          <div className="mb-8">
            {isSpinning ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, ease: "easeOut" }}
                className="w-32 h-32 mx-auto bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center"
              >
                <Gift className="w-16 h-16 text-white" />
              </motion.div>
            ) : lotteryResult ? (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", bounce: 0.5 }}
                className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl p-8 text-white"
              >
                <Star className="w-16 h-16 mx-auto mb-4" />
                <h3 className="text-2xl font-bold">恭喜获奖！</h3>
                <p className="text-xl mt-2">{lotteryResult.name}</p>
              </motion.div>
            ) : (
              <div className="w-32 h-32 mx-auto bg-gradient-to-br from-gray-300 to-gray-400 rounded-full flex items-center justify-center">
                <Gift className="w-16 h-16 text-white" />
              </div>
            )}
          </div>

          <button
            onClick={drawLottery}
            disabled={members.length === 0 || isSpinning}
            className="px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-bold text-lg hover:from-purple-600 hover:to-pink-600 disabled:opacity-50 transition-all"
          >
            {isSpinning ? '抽奖中...' : '开始抽奖'}
          </button>
          
          {members.length === 0 && (
            <p className="text-gray-600 mt-4">请先添加成员</p>
          )}
        </div>
      </motion.div>
    );
  };

  const renderGames = () => {
    const games = [
      {
        name: '数字炸弹',
        description: '随机生成1-100的数字，猜中者获胜',
        action: () => {
          const randomNum = Math.floor(Math.random() * 100) + 1;
          setGameResult(`幸运数字是: ${randomNum}`);
        }
      },
      {
        name: '真心话大冒险',
        description: '随机选择真心话或大冒险',
        action: () => {
          const options = ['真心话', '大冒险'];
          const choice = options[Math.floor(Math.random() * options.length)];
          setGameResult(`结果是: ${choice}`);
        }
      },
      {
        name: '随机队长',
        description: '从各组随机选择一名队长',
        action: () => {
          if (groups.length === 0) {
            setGameResult('请先进行分组');
            return;
          }
          const captains = groups.map(group => {
            const randomMember = group.members[Math.floor(Math.random() * group.members.length)];
            return `${group.name}: ${randomMember.name}`;
          });
          setGameResult(`队长们：\n${captains.join('\n')}`);
        }
      }
    ];

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">🎮 小游戏</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {games.map((game, index) => (
              <motion.div
                key={index}
                whileHover={{ scale: 1.05 }}
                className="border rounded-xl p-4 hover:shadow-lg transition-all cursor-pointer"
                onClick={game.action}
              >
                <h3 className="font-bold text-lg mb-2">{game.name}</h3>
                <p className="text-gray-600 text-sm mb-4">{game.description}</p>
                <button className="w-full px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors">
                  开始游戏
                </button>
              </motion.div>
            ))}
          </div>

          {gameResult && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-gradient-to-r from-green-500 to-blue-500 rounded-xl p-6 text-white text-center"
            >
              <h3 className="text-xl font-bold mb-2">游戏结果</h3>
              <p className="whitespace-pre-line">{gameResult}</p>
            </motion.div>
          )}
        </div>
      </motion.div>
    );
  };

  const renderHome = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div className="text-center">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
          团建管理系统
        </h1>
        <p className="text-xl text-gray-600">让团建活动更有趣、更高效</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          { label: '总成员', value: members.length, icon: Users, color: 'from-blue-500 to-blue-600' },
          { label: '分组数量', value: groups.length, icon: Shuffle, color: 'from-green-500 to-green-600' },
          { label: '最高积分', value: Math.max(...groups.map(g => g.totalPoints), 0), icon: Trophy, color: 'from-yellow-500 to-orange-500' },
        ].map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            className={`bg-gradient-to-br ${stat.color} rounded-xl p-6 text-white`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-lg opacity-90">{stat.label}</p>
                <p className="text-3xl font-bold">{stat.value}</p>
              </div>
              <stat.icon className="w-12 h-12 opacity-80" />
            </div>
          </motion.div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">快速开始</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => setCurrentView('members')}
            className="p-4 border border-dashed border-gray-300 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-colors"
          >
            <UserPlus className="w-8 h-8 text-blue-500 mx-auto mb-2" />
            <p className="font-semibold">添加成员</p>
            <p className="text-sm text-gray-600">开始添加团建参与者</p>
          </button>
          <button
            onClick={() => setCurrentView('groups')}
            className="p-4 border border-dashed border-gray-300 rounded-xl hover:border-green-500 hover:bg-green-50 transition-colors"
          >
            <Shuffle className="w-8 h-8 text-green-500 mx-auto mb-2" />
            <p className="font-semibold">自动分组</p>
            <p className="text-sm text-gray-600">智能分组，公平竞争</p>
          </button>
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Navigation */}
      <nav className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Users className="w-8 h-8 text-blue-600 mr-3" />
              <span className="text-xl font-bold text-gray-800">团建管理</span>
            </div>
            <div className="flex space-x-1">
              {navigationItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setCurrentView(item.id as View)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    currentView === item.id
                      ? 'bg-blue-500 text-white'
                      : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
                  }`}
                >
                  <item.icon className="w-4 h-4 inline mr-2" />
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'home' && renderHome()}
        {currentView === 'members' && renderMemberManagement()}
        {currentView === 'groups' && renderGrouping()}
        {currentView === 'scoring' && renderScoring()}
        {currentView === 'lottery' && renderLottery()}
        {currentView === 'games' && renderGames()}
      </main>
    </div>
  );
}
