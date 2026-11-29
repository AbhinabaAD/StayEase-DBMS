package com.stayease.hotelbooking.service;

import com.stayease.hotelbooking.entity.Hotel;
import com.stayease.hotelbooking.entity.HotelBranch;
import com.stayease.hotelbooking.repository.HotelBranchRepository;
import com.stayease.hotelbooking.repository.HotelRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@Service
public class HotelBranchService {

    private final HotelBranchRepository branchRepository;
    private final HotelRepository hotelRepository;

    public HotelBranchService(HotelBranchRepository branchRepository,
                              HotelRepository hotelRepository) {
        this.branchRepository = branchRepository;
        this.hotelRepository = hotelRepository;
    }

    public List<HotelBranch> getAllBranches() {
        return branchRepository.findAll();
    }

    public Optional<HotelBranch> getBranchById(Integer id) {
        return branchRepository.findById(id);
    }

    public List<HotelBranch> getBranchesByHotel(Integer hotelId) {
        return branchRepository.findByHotel_HotelId(hotelId);
    }

    public List<HotelBranch> getBranchesByCity(String city) {
        return branchRepository.findByCityIgnoreCase(city);
    }

    @Transactional
    public HotelBranch saveBranch(HotelBranch branch) {
        branch.setBranchId(null);
        branch.setHotel(resolveHotel(branch));
        return branchRepository.saveAndFlush(branch);
    }

    @Transactional
    public HotelBranch updateBranch(Integer id, HotelBranch updated) {
        HotelBranch existing = branchRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Branch not found"));
        existing.setHotel(resolveHotel(updated));
        existing.setBranchName(updated.getBranchName());
        existing.setAddress(updated.getAddress());
        existing.setCity(updated.getCity());
        existing.setState(updated.getState());
        existing.setPincode(updated.getPincode());
        existing.setCountry(updated.getCountry());
        existing.setPhone(updated.getPhone());
        return branchRepository.saveAndFlush(existing);
    }

    @Transactional
    public void deleteBranch(Integer id) {
        if (!branchRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Branch not found");
        }
        branchRepository.deleteById(id);
        branchRepository.flush();
    }

    private Hotel resolveHotel(HotelBranch branch) {
        Integer hotelId = branch.getHotel() == null ? null : branch.getHotel().getHotelId();
        if (hotelId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Hotel is required");
        }
        return hotelRepository.findById(hotelId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Hotel not found"));
    }
}
